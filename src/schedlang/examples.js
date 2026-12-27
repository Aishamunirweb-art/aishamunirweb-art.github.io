// Playground ke teen examples. Pehla wohi hai jo C# app khulte hi dikhata hai (sample.sl);
// baqi do mein us ki sirf aik class badli gayi hai.
const program = (title, entry) => `/* ${title} */

teacher Ali   "Dr. Ali Khan"     max 9;
teacher Sara  "Ms. Sara Ahmed"   max 9;
teacher Bilal "Mr. Bilal Hassan" max 6;

room R1   capacity 50;
room R2   capacity 50;
room Lab1 capacity 40;

section BCS5A size 45;
section BCS5B size 38;

course CC "Compiler Construction" credit 3 teacher Ali;
course DB "Database Systems" credit 3 teacher Sara;
course AI "Artificial Intelligence" credit 3 teacher Bilal;

schedule BCS5A {
    mon 08:30 - 10:00 : CC in R1;
    wed 08:30 - 10:00 : CC in R1;
    mon 10:00 - 11:30 : DB in R2;
    thu 10:00 - 11:30 : DB in R2;
    tue 11:30 - 13:00 : AI in R1;
    fri 11:30 - 13:00 : AI in R1;
}

schedule BCS5B {
    ${entry.cc}
    thu 08:30 - 10:00 : CC in R2;
    mon 11:30 - 13:00 : DB in Lab1;
    wed 11:30 - 13:00 : DB in Lab1;
    ${entry.ai}
    thu 14:00 - 15:30 : AI in R1;
}`

const cc = 'tue 08:30 - 10:00 : CC in R2;'
const ai = 'tue 14:00 - 15:30 : AI in R1;'

export const examples = [
  { id: 'valid', name: 'Valid timetable', code: program('Fall 2026 timetable - BS Computer Science', { cc, ai }) },
  { id: 'room', name: 'Room clash', code: program('Room clash: two classes in R1 on Wednesday at 08:30', { cc, ai: 'wed 08:30 - 10:00 : AI in R1;' }) },
  { id: 'teacher', name: 'Teacher clash', code: program('Teacher clash: Dr. Ali Khan has two classes on Monday at 08:30', { cc: 'mon 08:30 - 10:00 : CC in R2;', ai }) },
]
