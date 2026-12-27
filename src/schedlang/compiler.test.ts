// The 28 tests from TestSuite.cs, in the same order. Run: node --test src/schedlang/
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compile, describeMessage, generateHtml } from './compiler.ts'

export const DECLS = `teacher Ali "Dr. Ali Khan" max 9;
teacher Sara "Ms. Sara Ahmed" max 3;
room R1 capacity 50;
room R2 capacity 30;
section A size 45;
section B size 25;
course CC "Compiler Construction" credit 3 teacher Ali;
course DB "Database Systems" credit 3 teacher Sara;
`

let number = 0
const check = (phase: string, name: string, expected: string, run: () => [actual: string, passed: boolean]) =>
  test(`${++number} [${phase}] ${name}`, (t) => {
    const [actual, passed] = run()
    t.diagnostic(JSON.stringify({ name, expected, actual }))
    assert.ok(passed, `expected ${expected}, got ${actual}`)
  })

const tokens = (name: string, src: string, expected: string) =>
  check('Lexical', name, expected, () => {
    const actual = compile(src).tokens.map((t) => t.type).join(' ')
    return [actual, actual === expected]
  })
const error = (phase: string, name: string, src: string, ...parts: string[]) =>
  check(phase, name, `${phase} error: ${parts.join(' … ')}`, () => {
    const { errors } = compile(src)
    const hit = errors.find((e) => e.phase === phase && parts.every((p) => describeMessage(e).includes(p)))
    return [hit ? describeMessage(hit) : errors[0] ? describeMessage(errors[0]) : 'no errors', !!hit]
  })
const warning = (name: string, src: string, part: string) =>
  check('Semantic', name, `warning: ${part}`, () => {
    const { errors, warnings } = compile(src)
    const hit = warnings.find((w) => w.message.includes(part))
    return [hit ? describeMessage(hit) : 'no such warning', !!hit && errors.length === 0]
  })
const count = (phase: string, name: string, src: string, errors: number, classes: number) => {
  const text = (e: number, c: number) => `${e} error(s)${classes > 0 ? `, ${c} classes` : ''}`
  check(phase, name, text(errors, classes), () => {
    const r = compile(src)
    return [text(r.errors.length, r.classes.length), r.errors.length === errors && (classes === 0 || r.classes.length === classes)]
  })
}

// Phase 1: lexical analysis
tokens('Schedule entry is split into the right tokens', 'mon 09:30 - 10:00 : CC in R1;', 'Day Time Minus Time Colon Identifier In Identifier Semicolon EOF')
tokens('Comments are skipped', '// line comment\n/* block\ncomment */ room R1 capacity 50;', 'Room Identifier Capacity Number Semicolon EOF')
tokens('Text in quotes is one String token', 'teacher Ali "Dr. Ali Khan";', 'Teacher Identifier String Semicolon EOF')
error('Lexical', 'Badly written time is rejected', 'room R1 capacity 50; mon 9:5', "invalid time '9:5'")
error('Lexical', 'Unknown character is rejected', 'room R1 capacity 50 @;', "invalid character '@'")
error('Lexical', 'Unclosed text is reported', 'teacher Ali "Dr. Ali;', 'text is not closed')
error('Lexical', 'Unclosed comment is reported', 'room R1 capacity 50; /* oops', 'comment is not closed')

// Phase 2: syntax analysis
error('Syntax', "Missing ';' is reported on its own line", 'room R1 capacity 50\nroom R2 capacity 30;', 'line 1', "expected ';'")
error('Syntax', "Missing '-' between times", DECLS + 'schedule A { mon 09:00 10:00 : CC in R1; }', "expected '-' between the two times")
error('Syntax', "Missing '}' at end of schedule", DECLS + 'schedule A { mon 09:00 - 10:00 : CC in R1;', "missing its closing '}'")
error('Syntax', "Missing '}' before the next schedule does not hang",
  DECLS + 'schedule A { mon 09:00 - 10:00 : CC in R1;\nschedule B { tue 09:00 - 10:30 : DB in R2; }', "schedule block for 'A'", "missing its closing '}'")
error('Syntax', 'Statement with an unknown start', 'hello world;', 'expected teacher, room, section, course or schedule')
count('Syntax', 'Error recovery: two mistakes, two errors in one run', 'room R1 capacity;\nroom R2 50;\nroom R3 capacity 40;', 2, 0)

// Phase 3: semantic analysis
count('Semantic', 'Correct program compiles with 0 errors',
  DECLS + 'schedule A {\n mon 08:30 - 10:00 : CC in R1;\n wed 08:30 - 10:00 : CC in R1;\n}\n' +
  'schedule B {\n tue 09:00 - 10:30 : DB in R2;\n thu 09:00 - 10:30 : DB in R2;\n}', 0, 4)
error('Semantic', 'Name declared twice', 'room R1 capacity 50;\nroom R1 capacity 60;', 'already declared as a room')
error('Semantic', 'Course that was never declared', DECLS + 'schedule A { mon 09:00 - 10:00 : OS in R1; }', "course 'OS' is not declared")
error('Semantic', 'Wrong kind of name (teacher used as room)', DECLS + 'schedule A { mon 09:00 - 10:00 : CC in Ali; }', "'Ali' is a teacher, not a room")
error('Semantic', 'Class ends before it starts', DECLS + 'schedule A { mon 11:00 - 10:00 : CC in R1; }', 'ends (10:00) before it starts (11:00)')
error('Semantic', 'Time that does not exist', DECLS + 'schedule A { mon 25:00 - 26:00 : CC in R1; }', "'25:00' is not a real time")
error('Semantic', 'Room too small for the section', DECLS + 'schedule A { mon 09:00 - 10:00 : CC in R2; }', 'too small for A')
error('Semantic', 'Room clash (two sections, same room, same time)',
  DECLS + 'schedule A { mon 09:00 - 10:30 : CC in R1; }\nschedule B { mon 10:00 - 11:00 : DB in R1; }', 'room clash')
error('Semantic', 'Teacher clash (same teacher in two rooms)',
  DECLS + 'schedule A { mon 09:00 - 10:30 : CC in R1; }\nschedule B { mon 09:30 - 10:30 : CC in R2; }', 'teacher clash')
error('Semantic', 'Section clash (one section, two classes at once)',
  DECLS + 'schedule B { mon 09:00 - 10:30 : CC in R1; mon 10:00 - 11:00 : DB in R2; }', 'section clash')
count('Semantic', 'Back-to-back classes (10:00 end, 10:00 start) do not clash',
  DECLS + 'schedule A { mon 08:30 - 10:00 : CC in R1; mon 10:00 - 11:30 : CC in R1; }', 0, 2)
warning('Teacher over weekly limit gives a warning', DECLS + 'schedule B { mon 09:00 - 11:00 : DB in R2; tue 09:00 - 11:00 : DB in R2; }', 'more than the limit of 3')
warning('Hours not matching credit hours gives a warning', DECLS + 'schedule A { mon 09:00 - 10:00 : CC in R1; }', 'has 1 h/week but is 3 credit hours')

// Phase 4: code generation
check('Code gen', 'HTML timetable contains the class', 'Section A, 08:30–10:00, Dr. Ali Khan, Room R1', () => {
  const r = compile(DECLS + 'schedule A { mon 08:30 - 10:00 : CC in R1; }')
  const html = generateHtml(r.classes, r.loads, 'Test')
  const ok = ['Section A', '08:30–10:00', 'Dr. Ali Khan', 'Room R1'].every((s) => html.includes(s))
  return [ok ? 'all found in HTML' : 'missing in HTML', ok]
})
check('Code gen', 'Special characters are escaped in HTML', '<b> written as &lt;b&gt;', () => {
  const r = compile(DECLS.replace('"Compiler Construction"', '"<b>CC</b>"') + 'schedule A { mon 08:30 - 10:00 : CC in R1; }')
  const html = generateHtml(r.classes, r.loads, 'Test')
  const ok = html.includes('&lt;b&gt;CC&lt;/b&gt;') && !html.includes('<b>CC</b>')
  return [ok ? 'escaped' : 'not escaped', ok]
})
