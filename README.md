# MathQuest

Interactive maths lessons for Year 8 and Year 10. Open `index.html` in Chrome or Edge. Nothing needs to be installed.

## What is in it
- **Year 8 and Year 10 courses.** The topics come from the school's Edupage teaching plans (`y8_plan_edupage.xls`, `y10_plan_edupage.xls`). Each chapter of a plan is a **module**, and each row is a **topic card** that shows its lesson numbers. Each module lists its curriculum objectives and has a module test.
- **Make-up topic (Year 8).** *Make-up: number and algebra* is at the top of the Year 8 page. It goes back over ten ideas that often go wrong: types of numbers, prime factors, significant figures, squaring a negative number, a minus in front of a bracket, like terms, factorising, changing the subject, equations with fractions, and inequalities. It has the usual slides plus three *Spot the mistake* slides (Space shows what went wrong and the right working). Practice mixes the ten ideas. The **follow-up quiz** (12 questions, 20 minutes, also on the Exams page) covers all ten and then lists the ideas to look at again, with links to their topics. It is not part of the final exam, the mixed review or the topic map.
- **Mark as learned.** Each topic has a *Mark as learned* button: on the topic cards, next to the Slides and Practice tabs, and on the last slide. Learned topics turn green, and the course page shows how many topics are learned in total and in each module. This is saved in the browser (localStorage `maths.v2`, with the other progress); click again to undo.
- **Slides for every topic**, in this order:
  1. Title. The title's letters fade away and come back. This happens rarely (one effect every few seconds), and now and then a letter hangs from its last nail, wobbles and falls. Today's date (📅) is shown under the title. Under the title, Stix acts out a science story, one after another in random order (12 seconds each): Newton's apple, Archimedes in the bath, Galileo's tower, young Gauss adding 1 to 100, Pythagoras' squares and Eratosthenes measuring the Earth. ↻ shows another story; ✕ hides them (remembered), and *Stix ▸* brings them back.
  2. Key words: the topic's words in English and Russian, with 🔊 buttons that read each word aloud. Every word has a recording made with Google's text-to-speech (`audio/en`, `audio/ru`; 440 MP3 files, 6 MB), so it plays the same on every computer, also offline. A word without a recording is read by the browser's own voice for the language. The *Word meanings* slide has 🔊 buttons too. After adding words to `data/terms.js`, run `python tools/make_audio.py` to make their recordings.
  3. Word meanings: each word with a simple explanation, an example and a picture. Press Space to bring the words in one at a time.
  4. Why it matters: a fun fact, a real-life use and up to three fun or applied YouTube videos. Press Space to reveal each part.
  5. Video (Year 8)
  6. Interactive demo
  7. Three worked examples (easy, medium, hard). Each step appears when you click, and the figure is drawn as you go. Steps are numbered 1), 2), 3).
  8. Stix story: a short stick-figure story in the style of [stix](https://github.com/bassimeledath/stix) (MIT), different for every topic. Stix arrives in one of 6 ways (walking, on a skateboard, by parachute, with a jetpack, as a detective with a magnifying glass, or in cartwheels), next to a poster of one of the topic's key words with its picture. Stix finds a question from this topic on the board and thinks in one of 3 ways (a ? bubble, pacing up and down, or + − × ÷ popping up). Then Stix gets the idea and celebrates in one of 5 ways (a jump, a spin, a dance, confetti or stars) when the answer appears. Neighbouring topics never get the same story, and the captions name the topic and its key word. It takes 14 seconds: *Pause* while the class solves it first, *Replay*, or *New question*.
  9. Random-problem wheel: one segment for each student in the class's seating plan (🪑), with their alias, and each student has their own problem. Spin to pick who answers; their avatar and name are shown with the problem. Without a class list the wheel has 8 numbered problems.
  10. Check (three questions)
  11. 📝 Quiz (10 minutes). *Open the quiz* fills the whole screen with 5 new questions from the topic (2 easy, 2 medium and 1 hard), each with 6 answers **A–F**, and a ★ **A\* challenge** in the olympiad style for students who finish early (last digits, counting, clocks, painted cubes, x + 1/x, average speed, dice and so on; it matches the topic's strand: number, algebra, geometry, ratio or statistics). Press **▶ Start** for the 10-minute timer (it can be paused). At 0:00 a sound plays and the answers are shown; *Show answers* shows them earlier, and *New quiz* makes another one. Grades: 5 correct = A, 4 = B, 3 = C, 2 = D, 1 = E, 0 = U, and 5 correct plus the ★ = A\*. Students circle their letters on the **A4 answer sheet** ([print/quiz_answer_sheet.pdf](print/quiz_answer_sheet.pdf), linked on the slide): 15 blocks on one page, each with Topic and Date, rows 1–5 and ★ of A–F circles, a tick box after each row for marking themselves, the score out of 5 and a box for the letter grade. Two topics whose questions are all about words (*Algebra terminology*, *Simple constructions*) sometimes give only 4 answers, A–D.
  12. Practice

  Press **Space** to show the next step, use **← →** to change slides, and press **F** for full screen. In full screen (the *Full screen* button, or the browser's own F11), the slide fills the whole screen.
- **Interactive demos.** These cover:
  - straight lines (table, gradient–intercept and cover-up methods), matching a line to its equation, and real-life graphs
  - parallel lines, triangles, polygons, bearings and transformations
  - nets that fold into 3D shapes, and volume and surface area
  - ratio bars and percentage multipliers
  - averages, frequency tables, and charts (bar, pie, stem-and-leaf, histogram, time series)
  - a spinner experiment, sample spaces and tree diagrams
  - sequences
  - curves (Year 10)
- **Lesson timer** (top bar, and in the slides). It follows the school timetable by itself. During the lesson times (8:30–9:10, 9:15–9:55 and 10:00–10:40) it counts down the current lesson by the clock and shows *Lesson 1/2/3*, and between lessons it counts down the break. Click the word *Lesson* to change the times, or leave them empty to switch automatic timing off. Pressing ▶/⏸ or ↺ during a lesson switches to manual timing until that lesson ends, and 🕘 goes back to automatic timing. Outside the lesson times it is a manual 40-minute timer.
- **Soft notifications** appear in the bottom-right corner with a gentle chime at each lesson milestone:
  - the lesson starts
  - 5 min: new content
  - 13 min: worked examples
  - 21 min: practice
  - 7 minutes left: check understanding
  - 5 minutes left: exit ticket (with a button that opens it)
  - 1 minute left: pack up
  - the lesson ends (with the time of the next lesson)
  - 1 minute before the next lesson starts

  🔔 plays a test notification. Browsers only play sound after the page has been clicked once.
- **Classroom tools** (buttons in the slide bar, and in the Tools menu):
  - **🎟 Exit ticket** for the last 5 minutes. It first asks for the number of students (the size of the seating plan, or the last number used, is filled in). Choose a level in the same window, or later with the *Easy · Medium · Hard* switch in the exit ticket's top bar (new questions at that level; the last choice is remembered):
    - **Easy**: 4 options to choose from.
    - **Medium**: harder numbers and 6 options.
    - **Hard**: the hardest numbers, and the answer is a short number to type (question types with at most 5 digits or a small fraction in the answer come first). A student taps the dashed answer box in their block, and an on-screen keypad opens beside it (digits, minus, decimal point, fraction bar, delete, *Check ✔*). A keyboard works too. Each block can be checked once; a wrong answer is crossed out and the right one shown.

    The screen then splits into one numbered block per student and 2 extra, with the same question and different numbers in each. At every level it picks the **hardest question type of the topic** that has enough versions for everyone, hardest versions first. If the year has a seating plan, each block shows the student's alias and avatar; click the students who are absent before starting. *Students* changes the number, and *Show answers* reveals all the answers. When the timer reaches 5 minutes, its banner has a button that opens it.
  - **🌳 Topic map** (Tools menu, or the card on the home page). All 96 topics of Year 8 and Year 10 as a tree. The starting topics are on the left; each topic sits to the right of the topics it builds on, and the last column shows 12 careers the maths leads to (machine learning, data analysis, accounting, engineering and others). Click a topic to see what it builds on and leads to, and to check it with one medium and one hard question (on-screen keypad included). Both right marks the topic as **mastered** (green, saved in this browser). A topic whose earlier topics are all mastered gets a blue *ready to learn* border. Click a career to see how many of its topics are mastered and which to learn next. Zoom with −, +, *Fit* or Ctrl + wheel; drag or scroll to move around. The links between topics and the careers are in `data/graph.js`.
  - **▶ Shorts** (Tools menu) shows or hides a pane on the right that plays the YouTube Shorts listed in `data/shorts.js`, one at a time: ◀ ▶ to step, 🔀 for a random one, or click a thumbnail. The page moves over to make room, and the pane stays open (or closed) next time. Teachers can paste a link into *+ Add*; that one is kept only in this browser, so add it to `data/shorts.js` to share it. From a file the shorts open on YouTube instead.
  - **🔢 Number facts** (Tools menu). Shows a random fact about a number, or type any whole number up to 1 000 000 to see its prime factors, factors, special types, binary and Roman numeral. The facts are in `js/numfacts.js` and need no internet. 🔑 adds facts from the [math.tools Numbers API](https://math.tools/api/numbers), a paid service, if you enter a token; it is kept only in the browser. The Mars background pictures come from [Bootprint Space](https://bootprint.space).
  - **🪑 Seating plan** for each year (Tools menu, or the button on the year's page): 5 rows of 4 seats. Click a seat to type an alias and choose a [DiceBear](https://www.dicebear.com) avatar, or add a list of aliases at once. Drag students to move or swap them (on a touch screen, click the student and use *Move*), or shuffle the seats. It is stored only in this browser, and the avatar service gets a random code, never the alias.
  - **⚔️ Battle.** The screen splits into left and right halves, each with a hard question of the same type but different numbers. Several questions are tried and the ones that need the most working are kept, so very simple questions are left out. Each side answers on its own on-screen numpad. A 2-minute timer runs, and the first correct answer wins the round. Scores add up over the rounds, and you can click a team name to rename it. A wrong answer locks that side's numpad for 15 seconds, with a countdown, so teams cannot just guess.
  - **✏️ Pen.** Draw straight on top of the slides (button on the slide bar, or the **P** key). It has 6 colours, thin and thick lines, a highlighter, an eraser that removes a whole line, undo (Ctrl+Z) and clear. Each slide keeps its own drawing, saved in this browser, so it is still there when you open the lesson again (examples and random problems get new numbers each time, so clear those drawings if they no longer fit). The drawing moves with the slide when it scrolls, and the mouse wheel still scrolls. Press **Done**, **P** or Esc to use the slide again. On a touch panel (for example an iiyama interactive display) several students can draw at once: each finger or pen draws its own line, and press-and-hold does not open a menu.
  - **🔊 Noise detector** (teachers, Tools menu). A small floating window that starts in the bottom-right corner; drag its top bar to move it (the place is remembered) and – makes it smaller. Press *Start* and allow the microphone. The bar shows the noise level and the line is the limit (the *Limit* slider moves it). When the class stays above the line for a moment, the face turns angry and says something like “Shhh!”, “Quiet, please!” or “Inside voices!”, and the counter goes up (at most once every 3 seconds). From the 3rd time it goes **berserk**: dark red, shaking and steaming, with louder lines (“QUIEEEEET!!!”), until you press *↺ Reset*. The sound is only measured in the browser; nothing is recorded or sent. Browsers allow the microphone on GitHub Pages (https) and usually from a file too.
  - **😂 Meme break** (teachers, Tools menu; no longer a slide). Opens over the page, also in full screen: a maths meme from r/mathmemes or r/MathematicsMemes, through [Meme_Api](https://github.com/D3vd/Meme_Api). It needs the internet. NSFW and spoiler posts and rude titles are left out, but the text inside a picture cannot be checked. *Save* good memes before the lesson and tick *Saved only* to show just those. *Hide* never shows a meme again. *Close ✕* goes back to the slide.
  - **🖊 Whiteboard.** Students can draw and write. It has a pen, straight lines, dots, text, an eraser, 6 colours, 4 sizes, undo and clear, a background that switches between grid, plain and dots, and *Save* to download a PNG. The drawing stays until you clear it. The pen and eraser work with several fingers at once on a touch panel.
    - **🎯 Task mode** shows a coordinate grid with a task. The task types are plot points, plot and join a shape, draw *y = mx + c*, draw *x = a* or *y = b*, midpoint, reflection, translation and rotation. You can also type your own task. Students answer with the Dot and Line tools, which snap to the grid (turn *Snap* off for free placement). *Check ✓* marks each dot and line green or red. *Show answer* draws the answer in dashed green, and *New task* picks new numbers.
- **Fits any screen.** Text, buttons and slides scale with the size of the window, and full-screen slides get bigger again for a projector. The exit ticket tries several block layouts and numbers of columns, and uses the one with the largest text that still fits on the screen. Wording that is the same in every block is shown once, above the blocks.
- **Tools menu.** Also links to [Wheel of names](https://spinthewheel.io/), [Bouncy Balls](https://bouncyballs.org/) (noise meter) and the [Kahoot channel](https://create.kahoot.it/channel/fb860daf-26f1-43c6-913f-98baf1ad0633).
- **Practice** (12 random questions per topic, with hints and worked solutions), **module tests** and a **final exam** for each year. Every typed answer has a ⌨ button for an **on-screen keypad** under the answer box (digits, minus, decimal point, fraction bar, delete, clear, *Check ✔*). Once it has been opened it opens by itself for every answer (⌨ again turns that off). On touch screens it opens by itself from the start, in place of the phone keyboard.
- **✍️ Write** (a tab on every topic with questions that have working). The student solves a question by hand on a ruled pad, **one step on each line**, with a finger, pen or mouse (✏️ Pen, 🧽 Eraser, Undo, Clear, + Line). The lines are tall (130 px) and there are only as many as the question needs: one for each step of the model solution, plus one for the answer if the last step does not give it (*+ Line* adds more). Each empty line shows a faint grey example (*e.g. 2x = 12*): the same step of another question of the same type, with other numbers, so it shows the form of the step without giving the answer. The example goes as soon as something is written on that line. *Check my working ✔* reads each line with a handwriting model and then:
  - marks every line: ✓ correct, ✗ a mistake (with why: “36 − 7 is not equal to 28”, “this line does not follow from the line before”, “the two sides are not equal for every x”), ↷ correct working that follows from an earlier mistake, • not checked (words, a list);
  - names the **first mistake** and says whether the **answer** on the last line is right;
  - shows the **model solution** next to the working, with ✓ *line 2* where the student's working matches a step and ○ where a step was skipped (steps done in the head are fine).

  **Hints for each line.** Every line of the pad has a 💡 button. It shows a hint in a bubble on that line: the matching step of the model solution with its result hidden (“Subtract x: 2x + 5 = …”, “4 × 9 = …”, “Last line: write the answer, x = …”); click again to hide it. After a check, the hints follow the student's own working: after a mistake the hint is the step that should come next, and a line that follows from a mistake says “Fix line 3 first”. Each checked line also has a *💡 Hint* in the results table.

  **Full screen.** *⛶ Full screen* (or the **F** key) shows the question, the pad and the results on the whole screen, for an interactive panel; the same button or Esc goes back.

  The reader shows what it read in a box for each line; if it misread something, correct it there and press *Check again*. It can check sums, equations in one letter (also quadratics, trigonometry and rounded answers), expanding and factorising (both sides must be equal for every value), percentages as labels (60% = 72) and unit conversions (50 miles = 80 km).

  The handwriting model is [Pix2Text-MFR 1.5](https://huggingface.co/breezedeus/pix2text-mfr-1.5) (MIT licence), made smaller (8-bit, 31 MB, in `models/mfr`). It runs **in the browser** with [onnxruntime-web](https://onnxruntime.ai): the writing never leaves the computer. The first check downloads it (31 MB, with a progress bar) and the browser keeps it. It reads one line in about a second. It may only write the letters that the question uses, so a 5 that looks like an *s* is read as 5. Without the internet the first time, the working can be typed in boxes instead. Opened from a file (not GitHub Pages), it loads the model from the GitHub Pages copy.
- **Paper exams** (teachers, on the Exams page): printable A4 exam sheets with a separate answer key (answers, marks and worked solutions). Each has a version number: a sheet and an answer key with the same version always match, and *New version* makes the same test with other numbers. Use *🖨 Print or save as PDF*. The papers are listed in `PAPER_EXAMS` in `js/paper.js`. Questions are ordered from easy to hard; marks (1–3) come from the level and the number of working steps, and multiple-choice questions are worth less. Ready-made PDFs (version 2026) are in [`exams/`](exams/):
  - Year 8: [Number](exams/Y8_Number_exam.pdf) ([answers](exams/Y8_Number_answers.pdf)), [Algebra](exams/Y8_Algebra_exam.pdf) ([answers](exams/Y8_Algebra_answers.pdf)), [Sequences](exams/Y8_Sequences_exam.pdf) ([answers](exams/Y8_Sequences_answers.pdf))
  - Year 10: [Number and algebra](exams/Y10_Number_and_Algebra_exam.pdf) ([answers](exams/Y10_Number_and_Algebra_answers.pdf))

## Accounts (Firebase)
Accounts are **off** until you add a Firebase config; without one the site is open to everyone and progress stays in the browser, as before.

- **Students** register with a **username**, their **name** and **Year 8 or Year 10** (plus a password). They see only their year: its course, exams and topic-map questions. Seating plans, exit ticket and battle are hidden for them.
- **Teachers** register with an e-mail address that is on the teacher list. They see everything, the paper exams, and a **Students** page with two views:
  - **List:** every student with their year, number of correct answers, topics mastered, last activity and correct answers per topic. A teacher can move a student to the other year or remove them.
  - **Progress grid:** one year at a time, a row per student and a column per topic (grouped by module) and per test. Each topic cell shows the correct answers in that topic, shaded by how many, and a ✓ when the student passed that topic's check on the 🌳 Topic map. Each test cell shows the student's best result in %. The *Class* row shows how many students practised and mastered each topic. *⬇ CSV* downloads the grid for a spreadsheet.
  - **Test results:** one year at a time, a row per student and a column per online test (module tests, the final exam and the make-up quiz). Each cell is the student's best result in %, with that score and the number of attempts; hover for the last result and its date. The *Average* column is the mean of the tests the student has taken, and the *Class average* row shows each test's average and how many students took it. Green is 70 % or more, amber 50–69 %, red below 50 %. *⬇ CSV* downloads it. Results are saved from the moment this was added; earlier attempts are not included.
- Anyone signed in can click their name at the top to change it.
- **What is sent to Firebase:** one small document per user: role, name, username and year (students), the total number of correctly solved problems, the number per topic or exam, the topics passed on the topic map (with the date), the best result in each online test (%, score, attempts, last result and date), and the time of the last update. Answers, questions, seating plans and drawings stay in the browser. Correct answers are added up and sent at most every 15 seconds, and when the page is closed.
- **After updating the site, publish `firestore.rules` again** (Firebase console → Firestore → Rules): the test results need the new rules, and until then they are not saved.
- Counted: practice questions answered correctly (first time only), correct answers in an online exam when it is submitted, and correct answers on the topic map.

**Setting up (once):**
1. In the [Firebase console](https://console.firebase.google.com) create a project, then add a **Web app**. Copy its config into `js/firebase-config.js` (`window.FIREBASE_CONFIG={apiKey:…, authDomain:…, projectId:…, appId:…}`).
2. **Authentication → Sign-in method:** turn on **Email/Password**. Under *Settings → Authorized domains*, add the address where the site is hosted (for example `yourname.github.io`).
3. **Firestore Database:** create it, then paste [`firestore.rules`](firestore.rules) into *Rules* and publish. Publish them again whenever `firestore.rules` changes.
4. In Firestore, add the document **`config/teachers`** with a field **`emails`** (array) holding the teachers' e-mail addresses in lower case. Only these addresses can register as teachers.

**A teacher without an e-mail address** (signs in with the username `teacher`):
1. *Authentication → Users → Add user*: e-mail `teacher@teachers.mathquest.local`, and the password you chose.
2. Add `teacher@teachers.mathquest.local` to the `emails` list in `config/teachers`.
3. Sign in on the site with username **teacher** and that password. The teacher profile is made at the first sign-in.

Other teachers can be added the same way (`<name>@teachers.mathquest.local`, signing in as `<name>`), or register themselves with their real e-mail. The password is never stored in the site's files.

Students' usernames become `<username>@students.mathquest.local` for Firebase (no mail is sent there). A student who forgets their password: remove them on the Students page and delete their account in *Authentication → Users*, then they can register again with the same username. Sign-in needs the internet; the site files themselves are not secret, so accounts organise access rather than lock the materials away.

## Videos
**Interactive videos (H5P style).** When the site is opened through a web address, videos play in interactive mode. The video stops at checkpoints (by default at 30%, 60% and 85% of its length) and asks a 4-option question from the topic. A wrong answer shows the worked solution, and *Watch that part again* rewinds. After answering, close the question with ✕ or *Continue*. At the end, a summary quiz of three questions gives the total score. Markers on the timeline show each question and turn green or red once it is answered. Use *✎ Edit questions* to move or delete checkpoints, add a topic question at the current time, or write your own question. These changes are saved in the browser. Untick *Interactive* to use the plain YouTube player.

**Fun videos.** These were found by searching YouTube for each topic's real-life uses, and some were chosen by hand. Check a video before showing it to a class. To change them, edit `tools/build_extras.py` (the `E` table holds the facts and search queries, and `PICK` holds hand-chosen videos), then run `python tools/build_extras.py`. Add `--search` to search YouTube again.

Year 8 topics embed videos from the playlist *Cambridge Lower Secondary Mathematics Book 8* (`PLYl6YfuS48dsFXbJCmnv4WyVzcA6ACokX`), matched to topics by exercise number. YouTube does not play embedded or interactive videos in a page opened straight from a file (`file://`). In that case use **Open on YouTube**, or serve the folder over http, for example with GitHub Pages or `python -m http.server`.

## Files
| Path | Contents |
|---|---|
| `data/y8.js`, `data/y10.js` | Courses built from the Edupage plans. Do not edit these by hand. |
| `tools/build_plans.py` | Rebuilds the two data files. It also maps each topic to its question types, demo and videos. Run `python tools/build_plans.py` (the `.xls` plans must be in the folder above `MathQuest`). |
| `data/makeup.js`, `js/g_makeup.js` | The Year 8 make-up topic (its ideas, *Spot the mistake* cards and links) and its question types. Keep it as the last chapter: saved progress uses topic numbers. |
| `js/lib.js`, `js/g_*.js` | Problem generators. Each one takes `(random, level)` and returns a question with solution steps. Some also return optional figure frames for the step-by-step examples. |
| `js/demos.js` | Interactive demos. |
| `js/timer.js` | 40-minute lesson timer. |
| `js/tools.js`, `css/tools.css` | Exit ticket and battle mode, plus the styles for all the overlay tools. |
| `js/auth.js`, `js/firebase-config.js`, `firestore.rules` | Accounts: sign-in and registration, what each user may see, counting correct answers, the teachers' Students page, and the Firestore security rules. |
| `js/paper.js`, `exams/` | Printable paper exams and answer keys, and the ready-made PDFs. |
| `js/tmap.js`, `data/graph.js` | Topic map: drawing the tree and the mastery check, and which topics build on which, plus the careers. |
| `js/shorts.js`, `data/shorts.js` | The ▶ Shorts pane and its list of YouTube Shorts links. |
| `js/stix.js`, `css/stix.css` | Stix: the stick figure (stix geometry, poses and faces), the story slide of every topic (arrivals, thinking, celebrations, key-word poster) and the science stories on the title slide. |
| `js/board.js` | Whiteboard and its task mode. |
| `js/memes.js`, `js/seats.js`, `js/numfacts.js`, `css/class.css` | Meme break tool, seating plans and number facts. |
| `css/scale.css` | Scaling of text, slides and buttons to the screen size. |
| `js/pen.js` | Pen mode for drawing on the slides; drawings are saved in localStorage (`maths.pen.<course>.<topic>`). |
| `data/terms.js`, `js/terms.js` | Key words for every topic (English, Russian, explanation, example) and the pictures for the *Word meanings* slide. |
| `audio/en`, `audio/ru`, `tools/make_audio.py` | Recordings of the key words (one MP3 per word and language) and the script that makes them. |
| `data/extras.js`, `tools/build_extras.py` | Fun facts, real-life uses and fun videos for each topic. `data/extras.js` is generated, so edit the Python file instead. |
| `js/intro.js`, `js/ivideo.js`, `css/intro.css` | The animated title slide, the *Why it matters* slide and the interactive video player. |
| `js/engine.js`, `js/ui.js` | Course model, exams, pages and slides. |
| `js/quiz.js`, `print/quiz_answer_sheet.html` | The 📝 10-minute quiz slide (questions, 6 answers, timer, answers, grades, the ★ A* challenge questions). The answer sheet page; print it to PDF (A4, no margins) to make `print/quiz_answer_sheet.pdf`. |
| `js/htr.js`, `models/mfr/` | The ✍️ Write tab: the ruled pad, the handwriting model (loading, reading a line), turning its LaTeX into plain maths, and checking the working line by line against the model solution. |
| `test.html`, `test_ui.html` | Self-tests. Open them in a browser; the result is shown at the top of the page. |
| `test_htr.html` | Test of the real handwriting model: writes 16 lines in handwriting fonts and reads them. It needs the internet and a web server (for example `python -m http.server`, then open `http://localhost:8000/test_htr.html`). |

The older Year 7 app (`app.js`, `topics.js`, … in the root) and `tools/extract_books.py` are kept for reference. The site does not use them.
