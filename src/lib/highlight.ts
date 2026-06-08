export type Language = "yaml" | "json" | "shell" | "ini";

export type TokenKind =
  | "placeholder"
  | "key"
  | "string"
  | "number"
  | "boolean"
  | "comment"
  | "command"
  | "flag"
  | "punct"
  | "plain";

export interface Token {
  kind: TokenKind;
  value: string;
}

const PLACEHOLDER_RE = /<[A-Z][A-Z0-9_]+>/;

function splitPlaceholders(value: string, base: TokenKind): Token[] {
  const out: Token[] = [];
  let rest = value;
  while (rest.length > 0) {
    const m = rest.match(PLACEHOLDER_RE);
    if (!m || m.index === undefined) {
      out.push({ kind: base, value: rest });
      break;
    }
    if (m.index > 0) {
      out.push({ kind: base, value: rest.slice(0, m.index) });
    }
    out.push({ kind: "placeholder", value: m[0] });
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
}

function tokenizeYamlLine(line: string): Token[] {
  const tokens: Token[] = [];
  const commentIdx = line.indexOf("#");
  let head = line;
  let trailingComment = "";
  if (commentIdx >= 0) {
    head = line.slice(0, commentIdx);
    trailingComment = line.slice(commentIdx);
  }

  const keyMatch = head.match(/^(\s*-?\s*)([A-Za-z0-9_./\-]+)(:)(\s*)(.*)$/);
  if (keyMatch) {
    const [, indent, keyName, colon, ws, valuePart] = keyMatch;
    if (indent) tokens.push({ kind: "plain", value: indent });
    tokens.push({ kind: "key", value: keyName });
    tokens.push({ kind: "punct", value: colon });
    if (ws) tokens.push({ kind: "plain", value: ws });
    if (valuePart) tokens.push(...tokenizeYamlValue(valuePart));
  } else {
    tokens.push(...tokenizeYamlValue(head));
  }

  if (trailingComment) tokens.push({ kind: "comment", value: trailingComment });
  return tokens;
}

function tokenizeYamlValue(value: string): Token[] {
  const trimmed = value.trim();
  if (trimmed === "") return [{ kind: "plain", value }];

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const lead = value.slice(0, value.indexOf("["));
    const inner = trimmed.slice(1, -1);
    const out: Token[] = [];
    if (lead) out.push({ kind: "plain", value: lead });
    out.push({ kind: "punct", value: "[" });
    const parts = inner.split(",");
    parts.forEach((raw, idx) => {
      const leading = raw.match(/^\s*/)?.[0] ?? "";
      const trailing = raw.match(/\s*$/)?.[0] ?? "";
      const core = raw.slice(leading.length, raw.length - trailing.length);
      if (leading) out.push({ kind: "plain", value: leading });
      if (core.startsWith('"') && core.endsWith('"')) {
        out.push(...splitPlaceholders(core, "string"));
      } else if (core !== "") {
        out.push(...splitPlaceholders(core, "string"));
      }
      if (trailing) out.push({ kind: "plain", value: trailing });
      if (idx < parts.length - 1) out.push({ kind: "punct", value: "," });
    });
    out.push({ kind: "punct", value: "]" });
    return out;
  }

  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    const lead = value.slice(0, value.indexOf('"'));
    const inner = trimmed;
    const out: Token[] = [];
    if (lead) out.push({ kind: "plain", value: lead });
    out.push(...splitPlaceholders(inner, "string"));
    return out;
  }

  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const lead = value.slice(0, value.indexOf(trimmed));
    const out: Token[] = [];
    if (lead) out.push({ kind: "plain", value: lead });
    out.push({ kind: "number", value: trimmed });
    return out;
  }

  if (trimmed === "true" || trimmed === "false" || trimmed === "null") {
    const lead = value.slice(0, value.indexOf(trimmed));
    const out: Token[] = [];
    if (lead) out.push({ kind: "plain", value: lead });
    out.push({ kind: "boolean", value: trimmed });
    return out;
  }

  return splitPlaceholders(value, "string");
}

function tokenizeJsonLine(line: string): Token[] {
  const tokens: Token[] = [];
  const re =
    /("(?:\\.|[^"\\])*")(\s*:)|("(?:\\.|[^"\\])*")|(-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?)|\b(true|false|null)\b|([{}\[\],:])|(\s+)/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null) {
    if (m.index > lastIndex) {
      tokens.push({ kind: "plain", value: line.slice(lastIndex, m.index) });
    }
    if (m[1] !== undefined) {
      tokens.push(...splitPlaceholders(m[1], "key"));
      tokens.push({ kind: "punct", value: m[2] });
    } else if (m[3] !== undefined) {
      tokens.push(...splitPlaceholders(m[3], "string"));
    } else if (m[4] !== undefined) {
      tokens.push({ kind: "number", value: m[4] });
    } else if (m[5] !== undefined) {
      tokens.push({ kind: "boolean", value: m[5] });
    } else if (m[6] !== undefined) {
      tokens.push({ kind: "punct", value: m[6] });
    } else if (m[7] !== undefined) {
      tokens.push({ kind: "plain", value: m[7] });
    }
    lastIndex = re.lastIndex;
  }
  if (lastIndex < line.length) {
    tokens.push({ kind: "plain", value: line.slice(lastIndex) });
  }
  return tokens;
}

function tokenizeShellLine(line: string): Token[] {
  if (line.trim().startsWith("#")) {
    return [{ kind: "comment", value: line }];
  }

  const tokens: Token[] = [];
  const re = /(\s+)|(--?[A-Za-z][A-Za-z0-9\-]*)|("(?:\\.|[^"\\])*"|'[^']*')|(\\)|([^\s"'\\]+)/g;
  let m: RegExpExecArray | null;
  let first = true;
  while ((m = re.exec(line)) !== null) {
    if (m[1]) {
      tokens.push({ kind: "plain", value: m[1] });
    } else if (m[2]) {
      tokens.push({ kind: "flag", value: m[2] });
    } else if (m[3]) {
      tokens.push(...splitPlaceholders(m[3], "string"));
    } else if (m[4]) {
      tokens.push({ kind: "punct", value: m[4] });
    } else if (m[5]) {
      if (first) {
        tokens.push({ kind: "command", value: m[5] });
      } else {
        tokens.push(...splitPlaceholders(m[5], "plain"));
      }
    }
    if (m[5]) first = false;
  }
  return tokens;
}

function tokenizeIniLine(line: string): Token[] {
  if (line.trim().startsWith("#") || line.trim().startsWith(";")) {
    return [{ kind: "comment", value: line }];
  }
  const sectionMatch = line.match(/^(\s*)(\[[^\]]+\])(\s*)$/);
  if (sectionMatch) {
    const [, lead, name, trail] = sectionMatch;
    const out: Token[] = [];
    if (lead) out.push({ kind: "plain", value: lead });
    out.push({ kind: "key", value: name });
    if (trail) out.push({ kind: "plain", value: trail });
    return out;
  }
  const kv = line.match(/^(\s*)([A-Za-z0-9_.\-]+)(\s*=\s*)(.*)$/);
  if (kv) {
    const [, lead, key, eq, val] = kv;
    const out: Token[] = [];
    if (lead) out.push({ kind: "plain", value: lead });
    out.push({ kind: "key", value: key });
    out.push({ kind: "punct", value: eq });
    if (val) out.push(...splitPlaceholders(val, "string"));
    return out;
  }
  return [{ kind: "plain", value: line }];
}

export function tokenize(source: string, language: Language): Token[][] {
  const lines = source.split("\n");
  return lines.map((line) => {
    switch (language) {
      case "yaml":
        return tokenizeYamlLine(line);
      case "json":
        return tokenizeJsonLine(line);
      case "shell":
        return tokenizeShellLine(line);
      case "ini":
        return tokenizeIniLine(line);
    }
  });
}
