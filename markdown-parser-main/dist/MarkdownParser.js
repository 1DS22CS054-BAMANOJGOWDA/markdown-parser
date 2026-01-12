"use strict";
const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;
let currentContainer = null;
/* =========================
   STREAMING PARSER STATE
========================= */
let buffer = "";
let inInlineCode = false;
let inCodeBlock = false;
// Do not edit this method
function runStream() {
    currentContainer = document.getElementById("markdownContainer");
    const tokens = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }
    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        }
        else {
            clearInterval(toCancel);
        }
    }, 20);
}
/* =========================
   STREAMING MARKDOWN PARSER
========================= */
function addToken(token) {
    if (!currentContainer)
        return;
    buffer += token;
    while (buffer.length > 0) {
        // Inside code block
        if (inCodeBlock) {
            const end = buffer.indexOf("```");
            if (end === -1) {
                appendSpan(buffer, "codeblock");
                buffer = "";
                return;
            }
            else {
                appendSpan(buffer.slice(0, end), "codeblock");
                buffer = buffer.slice(end + 3);
                inCodeBlock = false;
                continue;
            }
        }
        // Start code block
        if (buffer.startsWith("```")) {
            inCodeBlock = true;
            buffer = buffer.slice(3);
            continue;
        }
        // Inside inline code
        if (inInlineCode) {
            const end = buffer.indexOf("`");
            if (end === -1) {
                appendSpan(buffer, "inlinecode");
                buffer = "";
                return;
            }
            else {
                appendSpan(buffer.slice(0, end), "inlinecode");
                buffer = buffer.slice(end + 1);
                inInlineCode = false;
                continue;
            }
        }
        // Start inline code
        if (buffer.startsWith("`")) {
            inInlineCode = true;
            buffer = buffer.slice(1);
            continue;
        }
        // Normal text
        const nextTick = buffer.indexOf("`");
        if (nextTick === -1) {
            appendSpan(buffer, "text");
            buffer = "";
            return;
        }
        else {
            appendSpan(buffer.slice(0, nextTick), "text");
            buffer = buffer.slice(nextTick);
        }
    }
}
/* =========================
   RENDER HELPERS
========================= */
function appendSpan(text, type) {
    if (!currentContainer || text.length === 0)
        return;
    const span = document.createElement("span");
    span.innerText = text;
    if (type === "inlinecode") {
        span.style.fontFamily = "monospace";
        span.style.background = "#eee";
        span.style.padding = "2px 4px";
        span.style.borderRadius = "4px";
    }
    if (type === "codeblock") {
        span.style.display = "block";
        span.style.whiteSpace = "pre";
        span.style.fontFamily = "monospace";
        span.style.background = "#111";
        span.style.color = "#0f0";
        span.style.padding = "8px";
        span.style.margin = "6px 0";
        span.style.borderRadius = "6px";
    }
    currentContainer.appendChild(span);
}
//# sourceMappingURL=MarkdownParser.js.map