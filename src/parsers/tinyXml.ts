/**
 * Zero-dependency, non-recursive stack-based XML parser designed strictly for
 * ISO 20022 banking messages (CAMT.053/052/054, PAIN.001).
 *
 * Security guarantees:
 * - Ignores <?xml ...?>, <!-- ... -->, and <!DOCTYPE ...> declarations (no XXE / Billion Laughs)
 * - Strips XML namespace prefixes (e.g., ns:Ntry -> Ntry)
 * - Never auto-casts numbers or booleans (all leaf values stay exact strings)
 * - Explicit stack (no call-stack recursion overflow on large statements)
 */

export type XmlNode = string | XmlObject;
export interface XmlObject {
  [key: string]: XmlNode | XmlNode[] | undefined;
}

function decodeEntities(raw: string): string {
  if (!raw.includes("&")) return raw;
  return raw.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (m, ent: string) => {
    switch (ent) {
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default:
        if (ent.startsWith("#x")) {
          const code = parseInt(ent.slice(2), 16);
          return Number.isFinite(code) ? String.fromCodePoint(code) : m;
        }
        if (ent.startsWith("#")) {
          const code = parseInt(ent.slice(1), 10);
          return Number.isFinite(code) ? String.fromCodePoint(code) : m;
        }
        return m;
    }
  });
}

function stripNsPrefix(name: string): string {
  const colon = name.indexOf(":");
  return colon >= 0 ? name.slice(colon + 1) : name;
}

function parseAttributes(attrStr: string, target: XmlObject): void {
  const re = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrStr)) !== null) {
    const key = m[1];
    const val = decodeEntities(m[2] !== undefined ? m[2] : m[3] ?? "");
    // Preserve xmlns as @_xmlns (drop prefix if xmlns:foo for cleanliness)
    if (key === "xmlns" || key.startsWith("xmlns:")) {
      if (key === "xmlns" || target["@_xmlns"] === undefined) {
        target["@_xmlns"] = val;
      }
    } else {
      target[`@_${stripNsPrefix(key)}`] = val;
    }
  }
}

function attachChild(parent: XmlObject, tag: string, child: XmlNode): void {
  const existing = parent[tag];
  if (existing === undefined) {
    parent[tag] = child;
  } else if (Array.isArray(existing)) {
    existing.push(child);
  } else {
    parent[tag] = [existing, child];
  }
}

interface StackFrame {
  tag: string;
  node: XmlObject;
  hasAttrs: boolean;
  hasChildElements: boolean;
  textParts: string[];
}

export function parseTinyXml(xmlInput: string): XmlObject {
  const xml = xmlInput.charCodeAt(0) === 0xfeff ? xmlInput.slice(1) : xmlInput;
  const len = xml.length;
  const root: XmlObject = {};
  const stack: StackFrame[] = [];
  let i = 0;

  while (i < len) {
    const lt = xml.indexOf("<", i);
    if (lt === -1) {
      if (stack.length > 0 && i < len) {
        const chunk = xml.slice(i);
        if (chunk.trim().length > 0) {
          stack[stack.length - 1].textParts.push(decodeEntities(chunk));
        }
      }
      break;
    }

    if (lt > i && stack.length > 0) {
      const chunk = xml.slice(i, lt);
      if (chunk.trim().length > 0) {
        stack[stack.length - 1].textParts.push(decodeEntities(chunk));
      }
    }

    // Comment <!-- ... -->
    if (xml.startsWith("<!--", lt)) {
      const end = xml.indexOf("-->", lt + 4);
      i = end === -1 ? len : end + 3;
      continue;
    }

    // CDATA <![CDATA[ ... ]]>
    if (xml.startsWith("<![CDATA[", lt)) {
      const end = xml.indexOf("]]>", lt + 9);
      const data = end === -1 ? xml.slice(lt + 9) : xml.slice(lt + 9, end);
      if (stack.length > 0 && data.length > 0) {
        stack[stack.length - 1].textParts.push(data);
      }
      i = end === -1 ? len : end + 3;
      continue;
    }

    // Processing instruction <? ... ?>
    if (xml.startsWith("<?", lt)) {
      const end = xml.indexOf("?>", lt + 2);
      i = end === -1 ? len : end + 2;
      continue;
    }

    // DOCTYPE or other declaration <! ... > (handle nested [...] subset safely)
    if (xml.startsWith("<!", lt)) {
      let j = lt + 2;
      let bracketDepth = 0;
      let inQuote: string | null = null;
      while (j < len) {
        const ch = xml[j];
        if (inQuote) {
          if (ch === inQuote) inQuote = null;
        } else if (ch === '"' || ch === "'") {
          inQuote = ch;
        } else if (ch === "[") {
          bracketDepth += 1;
        } else if (ch === "]") {
          if (bracketDepth > 0) bracketDepth -= 1;
        } else if (ch === ">" && bracketDepth === 0) {
          j += 1;
          break;
        }
        j += 1;
      }
      i = j;
      continue;
    }

    // Find tag end '>' respecting quotes
    let gt = lt + 1;
    let inQuote: string | null = null;
    while (gt < len) {
      const ch = xml[gt];
      if (inQuote) {
        if (ch === inQuote) inQuote = null;
      } else if (ch === '"' || ch === "'") {
        inQuote = ch;
      } else if (ch === ">") {
        break;
      }
      gt += 1;
    }
    if (gt >= len) break;

    const rawTag = xml.slice(lt + 1, gt).trim();
    i = gt + 1;
    if (!rawTag) continue;

    // Closing tag </...>
    if (rawTag[0] === "/") {
      const frame = stack.pop();
      if (!frame) continue;
      const text = frame.textParts.join("").trim();
      let value: XmlNode;
      if (!frame.hasChildElements && !frame.hasAttrs) {
        value = text;
      } else {
        if (text.length > 0) {
          frame.node["#text"] = text;
        }
        value = frame.node;
      }
      if (stack.length > 0) {
        stack[stack.length - 1].hasChildElements = true;
        attachChild(stack[stack.length - 1].node, frame.tag, value);
      } else {
        attachChild(root, frame.tag, value);
      }
      continue;
    }

    // Self-closing tag <Tag .../>
    const selfClosing = rawTag[rawTag.length - 1] === "/";
    const content = selfClosing ? rawTag.slice(0, -1).trim() : rawTag;
    const wsIdx = content.search(/\s/);
    const fullName = wsIdx === -1 ? content : content.slice(0, wsIdx);
    const attrPart = wsIdx === -1 ? "" : content.slice(wsIdx + 1);
    const tag = stripNsPrefix(fullName);

    const node: XmlObject = {};
    const hasAttrs = attrPart.length > 0 && attrPart.includes("=");
    if (hasAttrs) {
      parseAttributes(attrPart, node);
    }

    if (selfClosing) {
      const value: XmlNode = hasAttrs ? node : "";
      if (stack.length > 0) {
        stack[stack.length - 1].hasChildElements = true;
        attachChild(stack[stack.length - 1].node, tag, value);
      } else {
        attachChild(root, tag, value);
      }
    } else {
      stack.push({
        tag,
        node,
        hasAttrs,
        hasChildElements: false,
        textParts: []
      });
    }
  }

  // Flush any unclosed frames gracefully
  while (stack.length > 0) {
    const frame = stack.pop()!;
    const text = frame.textParts.join("").trim();
    const value: XmlNode =
      !frame.hasChildElements && !frame.hasAttrs
        ? text
        : (text.length > 0 && (frame.node["#text"] = text), frame.node);
    if (stack.length > 0) {
      stack[stack.length - 1].hasChildElements = true;
      attachChild(stack[stack.length - 1].node, frame.tag, value);
    } else {
      attachChild(root, frame.tag, value);
    }
  }

  return root;
}
