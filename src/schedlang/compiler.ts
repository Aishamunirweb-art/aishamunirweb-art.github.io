// SchedLang in the browser: a port of my C# compiler.
// Same four phases, same grammar, same checks and same messages as
// Lexer.cs, Parser.cs, Checker.cs and Generator.cs. Change them together.

export type TokenType =
  | 'Teacher' | 'Room' | 'Section' | 'Course' | 'Schedule' | 'Max' | 'Capacity' | 'Size' | 'Credit' | 'In' | 'Day'
  | 'Identifier' | 'Number' | 'String' | 'Time'
  | 'Minus' | 'Colon' | 'Semicolon' | 'LBrace' | 'RBrace' | 'EOF'
export type Phase = 'Lexical' | 'Syntax' | 'Semantic'
export type Category = 'Keyword' | 'Day' | 'Identifier' | 'Number' | 'String' | 'Time' | 'Symbol' | 'EOF'

export interface Token { type: TokenType; lexeme: string; line: number; column: number }
/** column is 0 when it is not known (semantic messages) */
export interface Message { phase: Phase; isWarning: boolean; line: number; column: number; message: string }

const KEYWORDS = new Map<string, TokenType>([
  ['teacher', 'Teacher'], ['room', 'Room'], ['section', 'Section'], ['course', 'Course'],
  ['schedule', 'Schedule'], ['max', 'Max'], ['capacity', 'Capacity'], ['size', 'Size'],
  ['credit', 'Credit'], ['in', 'In'],
  ['mon', 'Day'], ['tue', 'Day'], ['wed', 'Day'], ['thu', 'Day'], ['fri', 'Day'], ['sat', 'Day'],
])
const SYMBOLS = new Map<string, TokenType>([
  ['-', 'Minus'], [':', 'Colon'], [';', 'Semicolon'], ['{', 'LBrace'], ['}', 'RBrace'],
])

export function category(type: TokenType): Category {
  switch (type) {
    case 'Day': case 'Identifier': case 'Number': case 'String': case 'Time': case 'EOF': return type
    case 'Minus': case 'Colon': case 'Semicolon': case 'LBrace': case 'RBrace': return 'Symbol'
    default: return 'Keyword'
  }
}

export function describeMessage(m: Message): string {
  const where = m.column > 0 ? `line ${m.line}, col ${m.column}` : `line ${m.line}`
  return `${m.phase} ${m.isWarning ? 'warning' : 'error'} at ${where}: ${m.message}`
}

// ---------------- Phase 1: lexical analysis ----------------
const isLetter = (c: string) => /^\p{L}$/u.test(c)
const isDigit = (c: string) => /^\p{Nd}$/u.test(c)
const isWord = (c: string) => isLetter(c) || isDigit(c) || c === '_'

export function tokenize(src: string): { tokens: Token[]; errors: Message[] } {
  const tokens: Token[] = []
  const errors: Message[] = []
  let pos = 0, line = 1, column = 1

  const atEnd = () => pos >= src.length
  const peek = () => (pos < src.length ? src[pos] : '\0')
  const peekNext = () => (pos + 1 < src.length ? src[pos + 1] : '\0')
  const advance = () => {
    const c = src[pos++]
    if (c === '\n') { line++; column = 1 } else column++
    return c
  }
  const add = (type: TokenType, lexeme: string, l: number, c: number) => { tokens.push({ type, lexeme, line: l, column: c }) }
  const error = (l: number, c: number, message: string) => { errors.push({ phase: 'Lexical', isWarning: false, line: l, column: c, message }) }

  const blockComment = () => {
    const sl = line, sc = column
    advance(); advance()
    while (!atEnd() && !(peek() === '*' && peekNext() === '/')) advance()
    if (atEnd()) return error(sl, sc, 'comment is not closed (missing */)')
    advance(); advance()
  }
  const readWord = (sl: number, sc: number) => {
    let word = ''
    while (!atEnd() && isWord(peek())) word += advance()
    add(KEYWORDS.get(word) ?? 'Identifier', word, sl, sc)
  }
  // 45  or  9:00 / 09:30
  const readNumberOrTime = (sl: number, sc: number) => {
    let text = ''
    while (!atEnd() && isDigit(peek())) text += advance()

    if (peek() === ':' && isDigit(peekNext())) {
      text += advance()
      let minuteDigits = 0
      while (!atEnd() && isDigit(peek())) { text += advance(); minuteDigits++ }
      if (minuteDigits !== 2 || text.indexOf(':') > 2) return error(sl, sc, `invalid time '${text}' (use hh:mm, like 09:30)`)
      return add('Time', text, sl, sc)
    }
    if (!atEnd() && (isLetter(peek()) || peek() === '_')) {
      while (!atEnd() && isWord(peek())) text += advance()
      return error(sl, sc, `invalid number '${text}'`)
    }
    add('Number', text, sl, sc)
  }
  const readString = (sl: number, sc: number) => {
    advance()
    let text = ''
    while (!atEnd() && peek() !== '"' && peek() !== '\n') text += advance()
    if (atEnd() || peek() === '\n') return error(sl, sc, 'text is not closed (missing ")')
    advance()
    add('String', text, sl, sc)
  }

  while (!atEnd()) {
    const c = peek()
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') { advance(); continue }
    if (c === '/' && peekNext() === '/') { while (!atEnd() && peek() !== '\n') advance(); continue }
    if (c === '/' && peekNext() === '*') { blockComment(); continue }

    const sl = line, sc = column
    if (isLetter(c) || c === '_') { readWord(sl, sc); continue }
    if (isDigit(c)) { readNumberOrTime(sl, sc); continue }
    if (c === '"') { readString(sl, sc); continue }

    advance()
    const symbol = SYMBOLS.get(c)
    if (symbol) add(symbol, c, sl, sc)
    else error(sl, sc, `invalid character '${c}'`)
  }
  add('EOF', '', line, column)
  return { tokens, errors }
}

// ---------------- Phase 2: syntax analysis ----------------
//   program      -> declaration* EOF
//   declaration  -> teacherDecl | roomDecl | sectionDecl | courseDecl | scheduleBlock
//   teacherDecl  -> "teacher" ID [ STRING ] [ "max" NUMBER ] ";"
//   roomDecl     -> "room" ID "capacity" NUMBER ";"
//   sectionDecl  -> "section" ID "size" NUMBER ";"
//   courseDecl   -> "course" ID [ STRING ] "credit" NUMBER "teacher" ID ";"
//   scheduleBlock-> "schedule" ID "{" entry* "}"
//   entry        -> DAY TIME "-" TIME ":" ID "in" ID ";"
export interface TeacherDecl { kind: 'teacher'; line: number; name: string; fullName: string; maxHours: number }
export interface RoomDecl { kind: 'room'; line: number; name: string; capacity: number }
export interface SectionDecl { kind: 'section'; line: number; name: string; size: number }
export interface CourseDecl { kind: 'course'; line: number; name: string; title: string; credit: number; teacher: string }
export interface Entry { line: number; day: string; startText: string; endText: string; course: string; room: string }
export interface ScheduleBlock { kind: 'schedule'; line: number; section: string; entries: Entry[] }
export type NamedDecl = TeacherDecl | RoomDecl | SectionDecl | CourseDecl
export type Decl = NamedDecl | ScheduleBlock

class ParseException extends Error {}
const describe = (t: Token) => (t.type === 'EOF' ? 'end of file' : t.lexeme)

// Like int.TryParse in C#: anything that does not fit a 32-bit int becomes 0
function toInt(t: Token): number {
  const value = /^[0-9]+$/.test(t.lexeme) ? Number(t.lexeme) : 0
  return value > 2147483647 ? 0 : value
}

export function parse(tokens: Token[]): { tree: Decl[]; errors: Message[] } {
  const errors: Message[] = []
  let current = 0

  const peek = () => tokens[current]
  const check = (type: TokenType) => peek().type === type
  const advance = () => {
    const t = tokens[current]
    if (t.type !== 'EOF') current++
    return t
  }
  const fail = (t: Token, message: string) => {
    errors.push({ phase: 'Syntax', isWarning: false, line: t.line, column: t.column, message })
    return new ParseException()
  }
  const expect = (type: TokenType, what: string): Token => {
    if (check(type)) return advance()
    const at = type === 'Semicolon' && current > 0 ? tokens[current - 1] : peek()
    throw fail(at, `expected ${what} but found '${describe(peek())}'`)
  }
  // After a mistake: skip to the next ';' or '}' and carry on
  const synchronize = () => {
    while (!check('EOF')) {
      const t = peek().type
      if (t === 'Semicolon') { advance(); return }
      if (t === 'RBrace' || t === 'Day' || t === 'Teacher' || t === 'Room' || t === 'Section' || t === 'Course' || t === 'Schedule') return
      advance()
    }
  }
  const recover = <T>(into: T[], rule: () => T) => {
    try { into.push(rule()) } catch (e) {
      if (!(e instanceof ParseException)) throw e
      synchronize()
    }
  }

  const teacher = (): Decl => {
    const { line } = advance()
    const name = expect('Identifier', 'a teacher name').lexeme
    const fullName = check('String') ? advance().lexeme : name
    let maxHours = 0
    if (check('Max')) { advance(); maxHours = toInt(expect('Number', "a number of hours after 'max'")) }
    expect('Semicolon', "';'")
    return { kind: 'teacher', line, name, fullName, maxHours }
  }
  const room = (): Decl => {
    const { line } = advance()
    const name = expect('Identifier', 'a room name').lexeme
    expect('Capacity', "'capacity'")
    const capacity = toInt(expect('Number', "a number after 'capacity'"))
    expect('Semicolon', "';'")
    return { kind: 'room', line, name, capacity }
  }
  const section = (): Decl => {
    const { line } = advance()
    const name = expect('Identifier', 'a section name').lexeme
    expect('Size', "'size'")
    const size = toInt(expect('Number', "a number after 'size'"))
    expect('Semicolon', "';'")
    return { kind: 'section', line, name, size }
  }
  const course = (): Decl => {
    const { line } = advance()
    const name = expect('Identifier', 'a course code').lexeme
    const title = check('String') ? advance().lexeme : name
    expect('Credit', "'credit'")
    const credit = toInt(expect('Number', "a number after 'credit'"))
    expect('Teacher', "'teacher'")
    const by = expect('Identifier', 'a teacher name').lexeme
    expect('Semicolon', "';'")
    return { kind: 'course', line, name, title, credit, teacher: by }
  }
  // mon 09:00 - 10:30 : CC in R1 ;
  const entry = (): Entry => {
    const day = expect('Day', 'a day (mon, tue, wed, thu, fri, sat)')
    const startText = expect('Time', 'a start time like 09:00').lexeme
    expect('Minus', "'-' between the two times")
    const endText = expect('Time', 'an end time like 10:30').lexeme
    expect('Colon', "':' before the course")
    const code = expect('Identifier', 'a course code').lexeme
    expect('In', "'in' before the room")
    const where = expect('Identifier', 'a room name').lexeme
    expect('Semicolon', "';'")
    return { line: day.line, day: day.lexeme, startText, endText, course: code, room: where }
  }
  // A new declaration cannot start inside a schedule block, so the closing '}' must be missing
  const startsDeclaration = () => check('Teacher') || check('Room') || check('Section') || check('Course') || check('Schedule')
  const schedule = (): Decl => {
    const kw = advance()
    const name = expect('Identifier', "a section name after 'schedule'").lexeme
    expect('LBrace', "'{'")
    const entries: Entry[] = []
    while (!check('RBrace') && !check('EOF') && !startsDeclaration()) recover(entries, entry)
    if (!check('RBrace')) errors.push({ phase: 'Syntax', isWarning: false, line: kw.line, column: kw.column, message: `schedule block for '${name}' is missing its closing '}'` })
    else advance()
    return { kind: 'schedule', line: kw.line, section: name, entries }
  }
  const declaration = (): Decl => {
    const t = peek()
    switch (t.type) {
      case 'Teacher': return teacher()
      case 'Room': return room()
      case 'Section': return section()
      case 'Course': return course()
      case 'Schedule': return schedule()
      default:
        advance()
        throw fail(t, `expected teacher, room, section, course or schedule but found '${describe(t)}'`)
    }
  }

  const tree: Decl[] = []
  while (!check('EOF')) recover(tree, declaration)
  return { tree, errors }
}

export function printTree(tree: Decl[]): string {
  const out = ['Program']
  for (const d of tree) {
    switch (d.kind) {
      case 'teacher': out.push(`├─ Teacher ${d.name} "${d.fullName}"${d.maxHours > 0 ? ` max ${d.maxHours}h` : ''}`); break
      case 'room': out.push(`├─ Room ${d.name} capacity ${d.capacity}`); break
      case 'section': out.push(`├─ Section ${d.name} size ${d.size}`); break
      case 'course': out.push(`├─ Course ${d.name} "${d.title}" credit ${d.credit} teacher ${d.teacher}`); break
      case 'schedule':
        out.push(`├─ Schedule ${d.section}`)
        d.entries.forEach((e, i) => out.push(`│   ${i === d.entries.length - 1 ? '└─ ' : '├─ '}${e.day} ${e.startText}-${e.endText}  ${e.course} in ${e.room}`))
    }
  }
  return out.join('\n') + '\n'
}

// ---------------- Phase 3: semantic analysis ----------------
export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat']

export interface Sym { name: string; kind: NamedDecl['kind']; details: string; line: number; node: NamedDecl }
/** One class meeting after checking. start and end are minutes from midnight. */
export interface ClassSlot {
  section: string; course: string; courseTitle: string; teacher: string; teacherName: string; room: string; day: string
  start: number; end: number; startText: string; endText: string; line: number; hasClash: boolean
}
export interface TeacherLoad { teacher: string; fullName: string; classes: number; hours: number; maxHours: number }

export function checkProgram(tree: Decl[]) {
  const symbols = new Map<string, Sym>()
  const errors: Message[] = []
  const warnings: Message[] = []
  const classes: ClassSlot[] = []
  const loads: TeacherLoad[] = []

  const error = (line: number, message: string) => { errors.push({ phase: 'Semantic', isWarning: false, line, column: 0, message }) }
  const warning = (line: number, message: string) => { warnings.push({ phase: 'Semantic', isWarning: true, line, column: 0, message }) }
  const hoursOf = (list: ClassSlot[]) => list.reduce((sum, c) => sum + (c.end - c.start) / 60, 0)

  const declare = (node: NamedDecl, details: string) => {
    const existing = symbols.get(node.name)
    if (existing) return error(node.line, `'${node.name}' is already declared as a ${existing.kind} on line ${existing.line}`)
    symbols.set(node.name, { name: node.name, kind: node.kind, details, line: node.line, node })
  }
  // Looks a name up and checks it is the right kind
  const expect = <K extends NamedDecl['kind']>(name: string, kind: K, line: number): Extract<NamedDecl, { kind: K }> | null => {
    const s = symbols.get(name)
    if (!s) { error(line, `${kind} '${name}' is not declared`); return null }
    if (s.kind !== kind) { error(line, `'${name}' is a ${s.kind}, not a ${kind}`); return null }
    return s.node as Extract<NamedDecl, { kind: K }>
  }
  const toMinutes = (text: string, line: number) => {
    const [h, m] = text.split(':').map(Number)
    if (!(h <= 23 && m <= 59)) { error(line, `'${text}' is not a real time`); return -1 }
    return h * 60 + m
  }

  const checkEntry = (e: Entry, sectionName: string, section: SectionDecl | null) => {
    const course = expect(e.course, 'course', e.line)
    const room = expect(e.room, 'room', e.line)

    const start = toMinutes(e.startText, e.line), end = toMinutes(e.endText, e.line)
    if (start < 0 || end < 0) return
    if (end <= start) return error(e.line, `class ends (${e.endText}) before it starts (${e.startText})`)
    if (start < 7 * 60 || end > 20 * 60) warning(e.line, `class at ${e.startText}-${e.endText} is outside 07:00-20:00`)

    if (section && room && room.capacity < section.size)
      error(e.line, `room ${e.room} (capacity ${room.capacity}) is too small for ${sectionName} (${section.size} students)`)
    if (!course || !room || !section) return

    const teacher = symbols.get(course.teacher)
    classes.push({
      section: sectionName, course: course.name, courseTitle: course.title, teacher: course.teacher,
      teacherName: teacher?.node.kind === 'teacher' ? teacher.node.fullName : course.teacher,
      room: e.room, day: e.day, start, end, startText: e.startText, endText: e.endText, line: e.line, hasClash: false,
    })
  }

  const findClashes = () => {
    const clash = (a: ClassSlot, b: ClassSlot, message: string) => {
      a.hasClash = b.hasClash = true
      error(b.line, message)
    }
    for (let i = 0; i < classes.length; i++)
      for (let j = i + 1; j < classes.length; j++) {
        const a = classes[i], b = classes[j]
        if (a.day !== b.day || a.start >= b.end || b.start >= a.end) continue // no overlap
        const when = `${b.day} ${b.startText}-${b.endText}`
        if (a.room === b.room) clash(a, b, `room clash: ${b.room} is already booked for ${a.course} (${a.section}, line ${a.line}) on ${when}`)
        if (a.teacher === b.teacher) clash(a, b, `teacher clash: ${b.teacherName} already teaches ${a.course} (${a.section}, line ${a.line}) on ${when}`)
        if (a.section === b.section) clash(a, b, `section clash: ${b.section} already has ${a.course} (line ${a.line}) on ${when}`)
      }
  }

  const checkLoadsAndCredits = () => {
    for (const t of tree) {
      if (t.kind !== 'teacher') continue
      const mine = classes.filter((c) => c.teacher === t.name)
      const load = { teacher: t.name, fullName: t.fullName, classes: mine.length, hours: hoursOf(mine), maxHours: t.maxHours }
      loads.push(load)
      if (t.maxHours > 0 && load.hours > t.maxHours) warning(t.line, `${t.fullName} teaches ${load.hours} h/week, more than the limit of ${t.maxHours}`)
    }
    const groups = new Map<string, ClassSlot[]>()
    for (const c of classes) {
      const key = `${c.section}|${c.course}`
      groups.set(key, [...(groups.get(key) ?? []), c])
    }
    for (const group of groups.values()) {
      const first = group[0]
      const node = symbols.get(first.course)?.node
      if (node?.kind !== 'course') continue
      const hours = hoursOf(group)
      if (Math.abs(hours - node.credit) > 0.01) warning(first.line, `${first.course} for ${first.section} has ${hours} h/week but is ${node.credit} credit hours`)
    }
    for (const c of tree)
      if (c.kind === 'course' && !classes.some((x) => x.course === c.name)) warning(c.line, `course ${c.name} is declared but never scheduled`)
  }

  // Pass 1: declarations -> symbol table
  for (const d of tree) {
    if (d.kind === 'teacher') declare(d, d.fullName + (d.maxHours > 0 ? `, max ${d.maxHours} h/week` : ''))
    else if (d.kind === 'room') declare(d, `capacity ${d.capacity}`)
    else if (d.kind === 'section') declare(d, `${d.size} students`)
    else if (d.kind === 'course') declare(d, `${d.title}, ${d.credit} credit, ${d.teacher}`)
  }
  for (const c of tree) if (c.kind === 'course') expect(c.teacher, 'teacher', c.line)

  // Pass 2: schedule entries
  const scheduled = new Set<string>()
  for (const b of tree) {
    if (b.kind !== 'schedule') continue
    const section = expect(b.section, 'section', b.line)
    if (section) {
      if (scheduled.has(b.section)) error(b.line, `section '${b.section}' has more than one schedule block`)
      scheduled.add(b.section)
    }
    for (const e of b.entries) checkEntry(e, b.section, section)
  }
  findClashes()
  checkLoadsAndCredits()
  return { symbols: [...symbols.values()], errors, warnings, classes, loads }
}

// ---------------- Phase 4: code generation ----------------
const DAY_NAMES: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' }
export const dayName = (d: string) => DAY_NAMES[d] ?? 'Saturday'

// Like WebUtility.HtmlEncode in C#
function escapeHtml(s: string): string {
  return s.replace(/[<>"'&\u00a0-\u00ff]|[\ud800-\udbff][\udc00-\udfff]|[\ud800-\udfff]/g, (c) => {
    if (c === '<') return '&lt;'
    if (c === '>') return '&gt;'
    if (c === '"') return '&quot;'
    if (c === '&') return '&amp;'
    if (c.length === 1 && c >= '\ud800' && c <= '\udfff') return '\ufffd'
    return `&#${c.codePointAt(0)};`
  })
}

const dateText = (d: Date) => {
  const two = (n: number) => String(n).padStart(2, '0')
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]
  return `${two(d.getDate())} ${month} ${d.getFullYear()}, ${two(d.getHours())}:${two(d.getMinutes())}`
}

export function generateHtml(classes: ClassSlot[], loads: TeacherLoad[], title: string, now = new Date()): string {
  const E = escapeHtml
  const out = [
    '<!DOCTYPE html>',
    `<html><head><meta charset="utf-8"><title>${E(title)}</title>`,
    '<style>',
    'body{font-family:Segoe UI,Arial,sans-serif;margin:32px;color:#222}',
    'h1{margin:0 0 4px}h2{margin:28px 0 8px;color:#1f4e79}.sub{color:#777;margin-bottom:16px}',
    'table{border-collapse:collapse;width:100%;margin-bottom:8px}',
    'th,td{border:1px solid #ccd;padding:8px;vertical-align:top;text-align:left}',
    'th{background:#1f4e79;color:#fff}td.day{font-weight:600;background:#f2f5f9;width:70px}',
    '.c{display:inline-block;margin:2px 6px 2px 0;padding:6px 10px;border-radius:6px;background:#e8f0fb;border-left:4px solid #1f4e79}',
    '.c b{display:block}.c span{font-size:12px;color:#555}',
    '@media print{body{margin:10mm}h2{page-break-before:always}h2:first-of-type{page-break-before:auto}}',
    '</style></head><body>',
    `<h1>${E(title)}</h1>`,
    `<div class="sub">Generated by the SchedLang compiler on ${dateText(now)}</div>`,
  ]
  for (const section of new Set(classes.map((c) => c.section))) {
    out.push(`<h2>Section ${E(section)}</h2>`, '<table><tr><th>Day</th><th>Classes</th></tr>')
    for (const day of DAYS) {
      const today = classes.filter((c) => c.section === section && c.day === day).sort((a, b) => a.start - b.start)
      if (today.length === 0) continue
      const cells = today.map((c) => `<div class="c"><b>${c.startText}–${c.endText} · ${E(c.course)}</b><span>${E(c.courseTitle)}<br>${E(c.teacherName)} · Room ${E(c.room)}</span></div>`)
      out.push(`<tr><td class="day">${dayName(day)}</td><td>${cells.join('')}</td></tr>`)
    }
    out.push('</table>')
  }
  out.push('<h2>Teacher load</h2><table><tr><th>Teacher</th><th>Classes</th><th>Hours / week</th><th>Limit</th></tr>')
  for (const l of loads) out.push(`<tr><td>${E(l.fullName)}</td><td>${l.classes}</td><td>${l.hours}</td><td>${l.maxHours > 0 ? l.maxHours : '–'}</td></tr>`)
  out.push('</table></body></html>')
  return out.join('\n') + '\n'
}

// ---------------- all four phases ----------------
export function compile(source: string) {
  const { tokens, errors: lexical } = tokenize(source)
  const { tree, errors: syntax } = parse(tokens)
  const { errors: semantic, warnings, ...checked } = checkProgram(tree)
  const byLine = (a: Message, b: Message) => a.line - b.line
  const errors = [...lexical, ...syntax, ...semantic].sort(byLine)
  return {
    tokens, tree, ...checked, errors,
    warnings: [...warnings].sort(byLine),
    // The C# app only exports when there are no errors and at least one class
    canExport: errors.length === 0 && checked.classes.length > 0,
  }
}
export type Result = ReturnType<typeof compile>
