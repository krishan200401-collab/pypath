import type { Lesson } from "./types";

export const LESSONS: Record<string, Lesson> = {
  "l1-what-is-programming": {
    id: "l1-what-is-programming",
    title: "What is programming?",
    minutes: 6,
    keywords: ["programming", "program", "instruction", "instructions", "order", "code"],
    intro:
      "Programming means writing instructions for a computer. A program is simply a list of those instructions. The computer reads them one by one and does exactly what each one says.",
    why:
      "Computers are fast and never get tired, but they cannot guess what you mean. Programming lets you tell them precisely what to do: add up your expenses, send a reminder, show a web page, or sort a thousand photos in a second.",
    analogy:
      "Think of a recipe. It lists steps in order: boil water, add pasta, wait ten minutes. A human cook can fill in gaps (\"add some salt\"). A computer cannot. A program is a recipe written so precisely that nothing needs to be guessed.",
    syntax: {
      text:
        "In Python, each line is usually one instruction, and lines run from top to bottom. Your very first instruction is print(). It shows whatever you put inside the brackets on the screen. Text must go inside quotes.",
      code: 'print("Step 1: Boil water")\nprint("Step 2: Add pasta")',
    },
    demo: {
      code: 'print("Hello! I am a program.")\nprint("I follow my instructions in order.")\nprint("This line runs last.")',
      lines: [
        { line: 'print("Hello! I am a program.")', note: "The first instruction. print shows the text inside the quotes." },
        { line: 'print("I follow my instructions in order.")', note: "Runs second, because it is the second line." },
        { line: 'print("This line runs last.")', note: "Runs last. Each print puts its text on a new line." },
      ],
    },
    mission: {
      title: "Wake the station",
      problem: [
        "You're awake! Good. The station lost power, and I'm the only system still running.",
        "The main computer works, but it has no instructions. It can't guess that we need light, air and an open door.",
        "So we have to tell it, one clear step at a time. That is programming. Ready?",
      ],
      learn: "Before we touch the controls, here is what a program is.",
      commands: [
        { system: "lights", text: "Lights on" },
        { system: "air", text: "Air on" },
        { system: "doors", text: "Doors open" },
      ],
      jumbled: ["doors", "lights", "air"],
      orderGoal: "We need light first, so we can see. Then air. The doors open last, once it is safe. The computer will follow your order exactly.",
      wrongOrder: {
        air: "The air pump started while the room was still dark. The computer didn't notice. It just followed your order. Light comes first.",
        doors: "The doors opened before the air was on! The computer didn't know that was unsafe. It just followed your order.",
      },
      rightOrder: "That's the right order. The computer ran your instructions from top to bottom. Now let's write them in real Python.",
      complete: "The station is awake",
    },
    exercise: {
      id: "ex-wake-station",
      title: "Wake the station",
      difficulty: "Easy",
      instructions:
        "Write a program that prints the three commands, each on its own line. The station obeys each line it recognises:\n\nLights on\nAir on\nDoors open",
      starter: '# Print each command on its own line\nprint("Lights on")\n',
      expectedOutput: "Lights on\nAir on\nDoors open",
      hints: [
        "A program runs its instructions in order, and each print() shows one line. You need one print for each command.",
        'The pattern is print("your text"). The text goes inside quotes, and the quotes go inside the brackets.',
        'print("Lights on")\nprint("Air on")\n# One more print for the last command',
      ],
      solution: 'print("Lights on")\nprint("Air on")\nprint("Doors open")',
    },
    knowledge: [
      {
        id: "k1-1",
        prompt: "What is a program?",
        options: ["A list of instructions a computer follows", "A part of the computer's hardware", "Any website", "A password for the computer"],
        answer: 0,
        explanation: "A program is a list of instructions. The computer carries them out one by one.",
      },
      {
        id: "k1-2",
        prompt: "In what order does Python run the lines of a simple program?",
        options: ["Randomly", "From bottom to top", "From top to bottom", "Shortest line first"],
        answer: 2,
        explanation: "Python starts at the first line and works its way down, one line at a time.",
      },
    ],
    summary: [
      "Programming means writing precise instructions for a computer.",
      "A program is a list of instructions that runs from top to bottom.",
      "Computers cannot guess, so instructions must be exact.",
      'print("text") shows text on the screen.',
    ],
    mastery: [
      {
        id: "m1-1",
        prompt: "What does this program show?",
        code: 'print("A")\nprint("B")',
        options: ["A and B on the same line", "A on one line, then B on the next", "B, then A", "Nothing"],
        answer: 1,
        explanation: "The lines run in order, and each print starts a new line.",
      },
      {
        id: "m1-2",
        prompt: "Why must program instructions be so precise?",
        options: ["Computers are slow", "Computers cannot guess what you meant", "Precise code looks nicer", "It uses less electricity"],
        answer: 1,
        explanation: "A computer does exactly what it is told and cannot fill in missing details.",
      },
      {
        id: "m1-3",
        prompt: "Which line correctly shows Hi on the screen?",
        options: ['Print("Hi")', "print(Hi)", 'print("Hi")', 'print "Hi"'],
        answer: 2,
        explanation: 'Python is case-sensitive (print, not Print), text needs quotes, and print needs brackets.',
      },
    ],
  },

  "l1-what-is-python": {
    id: "l1-what-is-python",
    title: "What is Python?",
    minutes: 6,
    keywords: ["python", "language", "guido", "readable", "uses"],
    intro:
      "Python is a programming language: a set of words and rules for writing instructions a computer can run. It was created by Guido van Rossum and first released in 1991. It is known for code that reads almost like English.",
    why:
      "Python is used for websites, data analysis, artificial intelligence, automation, games and science. Its clear style makes it one of the best first languages, and it has thousands of ready-made tools (libraries) you can reuse.",
    analogy:
      "Human languages have grammar. Python is like a language with a small, regular grammar: easy to learn, yet you can still write whole novels in it.",
    syntax: {
      text:
        "Python uses very few symbols. You can ask it to do maths directly inside print(). Numbers do not need quotes. If you give print several things separated by commas, it puts a space between them.",
      code: 'print(2 + 3)\nprint("Python", "is", "readable")',
    },
    demo: {
      code: 'print("Python can do maths:")\nprint(7 * 6)\nprint("Python", "can", "join", "words")',
      lines: [
        { line: 'print("Python can do maths:")', note: "Text in quotes is shown exactly as written." },
        { line: "print(7 * 6)", note: "No quotes, so Python calculates 7 times 6 and shows 42. The * symbol means multiply." },
        { line: 'print("Python", "can", "join", "words")', note: "Commas separate items. print shows them with a space between each one." },
      ],
    },
    exercise: {
      id: "ex-hours-year",
      title: "Let Python do the maths",
      difficulty: "Easy",
      instructions:
        "There are 365 days in a year and 24 hours in a day. Use print() to make Python calculate and show the number of hours in a year. Do not type the answer yourself; let Python multiply.",
      starter: "# Multiply 365 by 24 inside print()\n",
      expectedOutput: "8760",
      check: 'assert "*" in __code__, "Let Python do the maths: use * to multiply 365 by 24."',
      hints: [
        "Python can calculate for you. Put the calculation itself inside print(), not the answer.",
        "Multiplication uses the * symbol. Numbers do not need quotes.",
        "print(365 * ...)",
      ],
      solution: "print(365 * 24)",
    },
    knowledge: [
      {
        id: "k2-1",
        prompt: "What is Python?",
        options: ["A programming language", "A web browser", "A type of computer", "An operating system"],
        answer: 0,
        explanation: "Python is a programming language: words and rules for writing instructions.",
      },
      {
        id: "k2-2",
        prompt: "Why is Python often recommended for beginners?",
        options: ["It only works for small programs", "Its code is readable and close to English", "It has no rules", "It needs no computer"],
        answer: 1,
        explanation: "Python's simple, readable style lets you focus on ideas instead of symbols.",
      },
    ],
    summary: [
      "Python is a programming language created by Guido van Rossum (1991).",
      "It is used for web, data, AI, automation and much more.",
      "Python can calculate: print(7 * 6) shows 42.",
      "Commas in print() put spaces between items.",
    ],
    mastery: [
      {
        id: "m2-1",
        prompt: "What does this show?",
        code: "print(10 + 5)",
        options: ["10 + 5", "15", "105", "An error"],
        answer: 1,
        explanation: "Without quotes, Python calculates the sum and shows 15.",
      },
      {
        id: "m2-2",
        prompt: "What does this show?",
        code: 'print("10 + 5")',
        options: ["15", "10 + 5", "105", "An error"],
        answer: 1,
        explanation: "Inside quotes it is just text, so Python shows it exactly as written.",
      },
      {
        id: "m2-3",
        prompt: "Which of these is NOT something Python is commonly used for?",
        options: ["Analysing data", "Building websites", "Automating tasks", "Physically repairing hardware"],
        answer: 3,
        explanation: "Python is software. It cannot fix a broken part with its hands.",
      },
    ],
  },

  "l1-how-programming-languages-work": {
    id: "l1-how-programming-languages-work",
    title: "How programming languages work",
    minutes: 7,
    keywords: ["interpreter", "machine code", "binary", "bytecode", "translate", "syntaxerror", "error", "errors"],
    intro:
      "A computer's processor only understands machine code: long patterns of 0s and 1s. Programming languages let us write in words instead. A program called the interpreter translates your Python into something the computer can run.",
    why:
      "Knowing how Python runs your code helps you read errors. Python first checks that the whole file follows its grammar rules. If it does not, nothing runs (a SyntaxError). If the grammar is fine, it runs line by line and stops at the first line that goes wrong.",
    analogy:
      "The interpreter is like a live translator at a meeting. Before starting, the translator skims your whole speech for grammar mistakes. Then they translate it sentence by sentence. If one sentence makes no sense, they stop there.",
    syntax: {
      text:
        "Here are two kinds of mistakes. A missing bracket is a grammar mistake, so nothing runs. Using something Python does not know about is a runtime mistake: the lines before it still run.",
      code: '# Grammar mistake: nothing runs\nprint("Hello"\n\n# Runtime mistake: "Start" is shown, then an error\nprint("Start")\nprint(score)',
    },
    demo: {
      code: 'print("Line 1 runs")\nprint("Line 2 runs")\nprint(10 / 0)\nprint("This line never runs")',
      lines: [
        { line: 'print("Line 1 runs")', note: "The grammar is fine, so Python starts running from the top." },
        { line: 'print("Line 2 runs")', note: "Runs normally." },
        { line: "print(10 / 0)", note: "Dividing by zero is impossible, so Python stops here with a ZeroDivisionError." },
        { line: 'print("This line never runs")', note: "Never reached, because the program stopped on the line above." },
      ],
    },
    exercise: {
      id: "ex-fix-bracket",
      title: "Find and fix the error",
      difficulty: "Easy",
      instructions:
        "This program has a grammar mistake, so nothing runs. Press Run to see the error, then fix it so the output is:\n\nPython is running\nGoodbye",
      starter: 'print("Python is running"\nprint("Goodbye")\n',
      expectedOutput: "Python is running\nGoodbye",
      hints: [
        "Read the error message. It names the kind of problem and points near the line where Python got confused.",
        "Every opening bracket ( needs a matching closing bracket ).",
        'print("Python is running"   <- something is missing at the end of this line',
      ],
      solution: 'print("Python is running")\nprint("Goodbye")',
    },
    knowledge: [
      {
        id: "k3-1",
        prompt: "What does the Python interpreter do?",
        options: ["Designs the screen", "Translates and runs your Python code", "Stores your files", "Connects to the internet"],
        answer: 1,
        explanation: "The interpreter reads your code, translates it and runs it.",
      },
      {
        id: "k3-2",
        prompt: "Which language does a computer's processor understand directly?",
        options: ["Python", "English", "Machine code", "HTML"],
        answer: 2,
        explanation: "Processors run machine code. Everything else must be translated first.",
      },
    ],
    summary: [
      "Processors only understand machine code (0s and 1s).",
      "Python's interpreter translates and runs your code.",
      "A SyntaxError (grammar mistake) stops anything from running.",
      "Other errors stop the program at the line where they happen.",
    ],
    mastery: [
      {
        id: "m3-1",
        prompt: "What happens when this runs?",
        code: 'print("A")\nprint(5 / 0)\nprint("B")',
        options: ["A, then an error", "A, then B", "Only an error, nothing printed", "B, then A"],
        answer: 0,
        explanation: "The grammar is fine, so A prints. Line 2 fails, and the program stops before B.",
      },
      {
        id: "m3-2",
        prompt: "A file has a missing bracket on its last line. What happens when you run it?",
        options: ["Every line except the last runs", "Nothing runs; Python reports a SyntaxError", "Python fixes it for you", "Only the last line runs"],
        answer: 1,
        explanation: "Python checks the grammar of the whole file first, so nothing runs.",
      },
      {
        id: "m3-3",
        prompt: "Why are programming languages useful if computers only understand machine code?",
        options: ["They are faster than machine code", "People can write in readable words, and a program translates them", "They do not need translation", "They only work on phones"],
        answer: 1,
        explanation: "Languages are for humans. Translators like the interpreter bridge the gap.",
      },
    ],
  },

  "l1-installing-and-running-python": {
    id: "l1-installing-and-running-python",
    title: "Installing and running Python",
    minutes: 7,
    keywords: ["install", "installing", "repl", "shell", "script", "terminal", ".py", "python.org", "version"],
    intro:
      "To run Python on your own computer you install the interpreter from python.org. In PyPath you don't need to install anything, because Python runs right inside your browser. There are two ways to run Python: the interactive shell and script files.",
    why:
      "The interactive shell is great for quick experiments. Real programs live in files (ending in .py) that you can save, share and run again and again.",
    analogy:
      "The interactive shell is like a calculator: type something and get an answer straight away. A script is like a recipe card: you write all the steps first, then follow the whole card from top to bottom.",
    syntax: {
      text:
        "In the interactive shell you type after the >>> prompt and see the result immediately. To run a script file, open a terminal in its folder and type one of these commands. Use py on Windows and python3 on macOS or Linux. In a script, only print() shows results.",
      code: "# Run a script file\npy hello.py         # Windows\npython3 hello.py    # macOS / Linux\n\n# Check which version is installed\npython3 --version",
    },
    demo: {
      code: 'import sys\nprint("Hello from a script!")\nprint("Python version:", sys.version.split()[0])',
      lines: [
        { line: "import sys", note: "Loads a built-in toolbox called sys. You will learn about import in Level 4. For now, it lets us ask Python about itself." },
        { line: 'print("Hello from a script!")', note: "A normal print. In a script, nothing appears unless you print it." },
        { line: 'print("Python version:", sys.version.split()[0])', note: "Shows the version of Python running this code, here inside your browser." },
      ],
    },
    exercise: {
      id: "ex-script-print",
      title: "Shell vs script",
      difficulty: "Easy",
      instructions:
        "In the interactive shell, typing 2 + 2 shows 4 automatically. A script does not do that: you must use print(). Write a script that shows the result of 2 + 2, then the result of 10 - 3, each on its own line.",
      starter: "2 + 2\n10 - 3\n",
      expectedOutput: "4\n7",
      hints: [
        "Run the starter code. It calculates the answers, but a script only shows what you print.",
        "Wrap each calculation in print( ).",
        "print(2 + 2)\n# Now do the same for 10 - 3",
      ],
      solution: "print(2 + 2)\nprint(10 - 3)",
    },
    knowledge: [
      {
        id: "k4-1",
        prompt: "In the interactive shell, what does the >>> prompt mean?",
        options: ["An error happened", "Python is waiting for you to type", "The program has finished", "You must restart"],
        answer: 1,
        explanation: ">>> is the shell saying: ready, type a line of Python.",
      },
      {
        id: "k4-2",
        prompt: "Where should you download the official Python interpreter?",
        options: ["python.org", "Any app store", "A random download site", "You can't download it"],
        answer: 0,
        explanation: "python.org is the official home of Python.",
      },
    ],
    summary: [
      "Install Python from python.org. PyPath runs Python in your browser.",
      "The interactive shell (>>>) runs one line at a time and shows results straight away.",
      "Scripts are .py files run with py file.py (Windows) or python3 file.py.",
      "In a script, use print() to see results.",
    ],
    mastery: [
      {
        id: "m4-1",
        prompt: "A script file contains only this line. What appears when you run it?",
        code: "5 + 5",
        options: ["10", "5 + 5", "Nothing", "An error"],
        answer: 2,
        explanation: "Python calculates 10, but a script only shows results you print.",
      },
      {
        id: "m4-2",
        prompt: "Which file extension do Python scripts use?",
        options: [".python", ".txt", ".py", ".pt"],
        answer: 2,
        explanation: "Python files end in .py, for example hello.py.",
      },
      {
        id: "m4-3",
        prompt: "On macOS, which command runs a script called hello.py?",
        options: ["run hello.py", "python3 hello.py", "open python", "print hello.py"],
        answer: 1,
        explanation: "python3 followed by the file name runs the script.",
      },
    ],
  },

  "l1-understanding-code-editors": {
    id: "l1-understanding-code-editors",
    title: "Understanding code editors",
    minutes: 6,
    keywords: ["editor", "editors", "vs code", "pycharm", "idle", "highlighting", "indentation", "indentationerror", "line numbers"],
    intro:
      "A code editor is a text editor made for writing code. It colours your code (syntax highlighting), numbers your lines, indents for you and can point out mistakes. Popular editors include VS Code, PyCharm and IDLE, which comes with Python. PyPath has one built in.",
    why:
      "Editors save time and catch mistakes early. Colours help you see at a glance what is text, what is a number and what is a Python word. Line numbers help you find the line an error message mentions.",
    analogy:
      "A word processor underlines spelling mistakes as you type. A code editor does the same job for code.",
    syntax: {
      text:
        "Notice the colours in PyPath's editor: text in quotes, numbers and Python words each get their own colour. Python also cares about spaces at the start of a line (indentation). A line must not start with spaces unless Python expects it.",
      code: 'print("Text in quotes")\nprint(42)\n    print("Unexpected spaces")  # IndentationError',
    },
    demo: {
      code: 'print("Text in quotes is called a string")\nprint(42)\nprint(3 + 4)',
      lines: [
        { line: 'print("Text in quotes is called a string")', note: "The quoted part is coloured as text. Programmers call text a string." },
        { line: "print(42)", note: "Numbers get their own colour, which helps you spot them quickly." },
        { line: "print(3 + 4)", note: "The editor shows a calculation. Python shows the result: 7." },
      ],
    },
    exercise: {
      id: "ex-fix-indent",
      title: "Fix the indentation",
      difficulty: "Easy",
      instructions:
        "Run this code and read the error. Python found spaces where it did not expect them. Fix it so the output is:\n\nEditors help you\nspot mistakes",
      starter: 'print("Editors help you")\n  print("spot mistakes")\n',
      expectedOutput: "Editors help you\nspot mistakes",
      hints: [
        "The error is an IndentationError. Look at the start of each line using the line numbers.",
        "A normal top-level line starts right at the left edge, with no spaces before it.",
        'print("Editors help you")\nprint(...   <- no spaces before this line',
      ],
      solution: 'print("Editors help you")\nprint("spot mistakes")',
    },
    knowledge: [
      {
        id: "k5-1",
        prompt: "What is syntax highlighting?",
        options: ["Making code bold for printing", "Colouring different parts of code to make it easier to read", "Deleting mistakes automatically", "Running code faster"],
        answer: 1,
        explanation: "Highlighting colours strings, numbers and keywords so the structure is easy to see.",
      },
      {
        id: "k5-2",
        prompt: "Which simple editor comes with the official Python installer?",
        options: ["IDLE", "Word", "Photoshop", "Excel"],
        answer: 0,
        explanation: "IDLE is installed with Python from python.org.",
      },
    ],
    summary: [
      "A code editor helps you write, read and fix code.",
      "Syntax highlighting colours strings, numbers and keywords.",
      "Line numbers help you find the line an error mentions.",
      "Unexpected spaces at the start of a line cause an IndentationError.",
    ],
    mastery: [
      {
        id: "m5-1",
        prompt: "What error does this cause?",
        code: 'print("Hi")\n   print("there")',
        options: ["ZeroDivisionError", "IndentationError", "No error", "NameError"],
        answer: 1,
        explanation: "The second line starts with spaces Python did not expect.",
      },
      {
        id: "m5-2",
        prompt: "Do you need a special code editor to run Python?",
        options: ["Yes, Python only runs in VS Code", "No, but an editor makes writing code much easier", "Yes, you need PyCharm", "No, Python does not use files"],
        answer: 1,
        explanation: "Any text editor works. A code editor just makes the job easier.",
      },
      {
        id: "m5-3",
        prompt: "An error says the problem is on line 12. What editor feature helps most?",
        options: ["Dark mode", "Line numbers", "Font size", "Spell check"],
        answer: 1,
        explanation: "Line numbers let you jump straight to line 12.",
      },
    ],
  },
};
