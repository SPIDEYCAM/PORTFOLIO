"'"<!-- Cold read by a subagent with zero context about you. Verbatim, unedited. Nothing here has been applied to the site. -->

# Portfolio review: Vedant Bajpai (ML Engineer / Full-stack)

*Read as a hiring manager who knows nothing about you and has about 90 seconds.*

---

## 1. First impression (first 10 seconds)

- **Looks good, and looks like a designer's site.** Big serif name, grainy colour blobs, a letter-scramble animation, a "Scene 01 — Copper reflection" label. My honest first thought is "studio or agency portfolio", not "ML engineer".
- **I have to wait to see your name.** The name stays invisible until fonts *and* the intro MP3 have loaded (up to a 1.6 s timeout), and then it scrambles for another 2 s. That's about 3 seconds before the most basic fact is readable. On a slow connection it feels broken.
- **A sound may play.** If my browser allows it, a sting plays on load. If it's blocked, it plays on my first click while I'm still near the top. Either way, the first thing the site does is something I didn't ask for.
- **The fold tells me nothing about your work.** Under the name it says "ML Engineer · Full-stack · *with a designer's eye*". No project, no number, no employer, no link. To find out what you've built, I have to scroll past an icon grid ("Seven fields") and a manifesto paragraph.

**Net:** polished and confident, but it makes me work to find the evidence. A busy reviewer may never reach the Work section.

---

## 2. What makes me want to interview you

- **Real shipped things with live URLs.** datewisenz.com (a client in NZ, remote) and foreseeconsultingservices.in. Those are checkable, and that's rare for a new grad.
- **An ML internship with a concrete system.** MetaP: text-prompted video segmentation and tracking, mask propagation, a FastAPI inference layer. You give numbers (35% latency cut, 70% less manual annotation, 1,000+ frames). That's the right shape of claim.
- **Real range.** CV research (proctoring, EEG), production ML, and client web work. If the claims hold up, you can take something from model to UI alone, which small teams really value.
- **Craft.** The code is clean. You respect `prefers-reduced-motion`, wrap localStorage in try/catch, pause off-screen animations, throttle scroll work, write useful alt text and keep the name accessible after splitting it into letters. A front-end reviewer will notice, and it's a quiet signal that you care about quality.
- **The process section ties each step to a project** ("Seen in DatewiseNZ…", "Seen in MetaP…"). That's a good idea, even if the framing needs work (see below).

---

## 3. What makes me hesitate

- **It reads as a freelancer pitching clients, not a candidate applying for a job.** "Working with me is easy." "Have a project in mind?" "I still take the occasional client build." "Tell me what you're working on." A hiring manager wants "here is what I built, how, and what I learned", not a services pitch. You say you're "looking for ML engineering and full-stack roles", but the whole site's voice says agency.
- **Design takes up more of the page than engineering.** Seven animated icons, colour scenes, a hover-italic name, a press-S easter egg, a rotating three-name ticker, a still-life SVG and a "designer side" section. Meanwhile there isn't one architecture diagram, code snippet, repo, write-up or chart. For an ML role, that ratio says "this person cares more about how it looks than how it works", even if that isn't true.
- **Every "Code" link goes to your GitHub profile root** (`github.com/SPIDEYCAM/`). Three project cards and the GitHub button all go to the same place. That looks like either there are no public repos or you didn't bother. Either way it hurts.
- **The MetaP hero image.** A garden scene with a frosted search bar saying "people" and coloured outlines on each person looks a lot like Meta's Segment Anything (SAM 2/3) demo material, and the name "MetaP" adds to the doubt. I can't tell whether this is your system's output, a mock-up, or a stock or demo frame. If you built on SAM, **say so plainly** ("built on SAM 2; I did X, Y, Z"). Experienced reviewers will spot it, and unattributed reuse is a credibility hit you don't need. If it's really your output, show a short clip or a GIF from your own UI.
- **Visible template placeholders.** "[ Your workspace photo · 450×340 ]" and "[ Your portrait · 349×465 ]" are rendered on the live page. That reads as unfinished, and it clashes with the "sweats the kerning" pitch.
- **LinkedIn links to `https://www.linkedin.com/`**, the homepage and not your profile. Small, but it's the link recruiters click most.
- **Your skills list has no PyTorch, TensorFlow or JAX.** It also has no Docker, cloud (AWS/GCP), CI, model serving or experiment tracking. You claim "production ML" and "deploy & maintain", but the toolkit doesn't back it up. An ML hiring manager will notice this in seconds.
- **Buzzword breadth with nothing behind it.** LLMs, RAG and Agentic AI each get a tile and a toolkit line, but **no project on the site uses any of them.** Listing them unsupported makes the backed claims look weaker too.
- **Intern work described as senior ownership.** "ML Engineer at Sketchwave Studio" (in the ticker) versus "ML Engineer Intern" (on the card). Pick one, the accurate one. "In production" and "Deploy & maintain… we look at the numbers together" from an intern needs detail: who used it, at what scale, and what you owned versus the team.

---

## 4. What's missing

- **Per-project repo links**, or a clear note that the code is private or under NDA, with a public substitute.
- **At least one real case study** (one page or an expandable section): the problem, the constraints, the architecture diagram, model choice and why, dataset, evaluation method, results table, what failed, what you'd do next. MetaP or proctoring is the natural candidate. This is the most important missing piece.
- **Real screenshots or video of your own work.** DatewiseNZ uses an abstract SVG calendar (the HTML comment literally says "Swap for a screenshot"). Proctoring and EEG are generative art, not output. Show a frame with landmarks drawn on a real face (yours), a confusion matrix, an EEG spectrogram, or the actual app UI.
- **Evaluation details**: datasets, splits, baselines, what metric (see section 5).
- **A papers or write-ups link**, if the "research projects" produced a paper, poster, report or thesis.
- **A working LinkedIn URL.** Optionally a phone number, or a Calendly link for quick screens.
- **Graduation month and start date.** "Available 2026" is vague, especially since it's already late 2026. Say "Graduating May 2026, available immediately" or whatever is true.
- **Work authorisation and relocation**, if you're targeting roles outside India. "Remote, on-site" alone doesn't answer that.
- **A photo**, since you made slots for two. Or remove the slots.
- **Open-graph / social preview meta tags**, so the link looks good when pasted into Slack or LinkedIn. There's a description but no `og:image`.

---

## 5. Claims that feel weak or unverifiable

| Claim | Problem |
|---|---|
| "95% segmentation accuracy" (MetaP) | Pixel accuracy is close to meaningless for segmentation, because background pixels inflate it. Reviewers expect IoU/mIoU, or J&F for video object segmentation, on a named dataset or internal eval set. "95% accuracy" makes a CV person doubt the whole number set. |
| "70% less manual annotation" | Compared to what workflow? Measured how, and on how many videos? |
| "35% lower inference latency" | From what to what? p50 or p95? On what hardware? What changed (batching, async, model export, caching)? |
| "94.6% accuracy, under 100 ms" (proctoring) | Accuracy at *what*? Classifying cheating vs. not? Gaze direction? On what dataset, with how many subjects? Under 100 ms on what device? It's also listed as "behavioural anomaly detection", and anomaly detection usually isn't reported as accuracy. |
| "10,000+ signal samples… a CNN that reads mental effort" (EEG) | No accuracy given, no dataset named (is it a public set like STEW?), no subject-independent vs. subject-dependent split. "Reads mental effort" is marketing. |
| "1,000+ frames a session" | Fine, but frames per second or throughput would mean more. |
| "Typed, tested, reusable" | Nothing shows tests or coverage. |
| "Deployed, monitored, documented" | No mention of monitoring tooling anywhere. |
| "I usually reply within a day" | Fine, harmless. |
| "Models shipped as services", "Agentic AI: Plan · act · observe" | Tagline-level, with no project behind them. |

The pattern: you have numbers, which is good, but none of them come with the context that makes an engineer trust them. Two well-qualified metrics beat four bare ones.

---

## 6. UX and performance annoyances

**Sound (the biggest one):**
- **Autoplay audio on a recruiting site is a mistake.** People review portfolios in open offices, in meetings, with headphones on at volume, or with 30 tabs open. An intro sting followed by ambient music hurts you even when it's well made.
- **When it's blocked, it ambushes the visitor.** The intro is blocked → the visitor's first click near the top plays it. The ambient track is blocked on scroll (scrolling isn't a user gesture) → the visitor's *next click anywhere* starts music. That click could easily be on "Résumé (PDF)" or a project link. The visitor clicks to leave and music starts. That's the worst possible moment.
- The toggle only appears after scrolling. Before that there's no visible way to mute the intro.
- **Fix:** off by default, with an opt-in "Sound on" toggle visible from the start. Or remove the sound entirely. Nobody will miss it, and some reviewers will close the tab because of it.

**Performance:**
- `ambient.mp3` is **5 MB**. `metap.png` (1.4 MB, loaded eagerly, not lazy) and `foresee.png` (1.3 MB) are uncompressed PNGs of photographic content. Convert them to WebP or AVIF at display size; they'd be roughly 100–200 KB each.
- The hero name is held hidden waiting on the intro audio's `canplaythrough`. **Never block your name on an audio file.** Render the name immediately and make the animation an enhancement.
- Google Fonts with three families plus variable axes, before anything renders. Acceptable, but consider self-hosting or subsetting.
- A permanent `requestAnimationFrame` loop runs for the custom cursor, even when the mouse is idle. Minor.

**Interaction:**
- **There's no navigation on tablet or mobile.** Below 1000 px the nav links are hidden, and the "menu" button just scrolls to Contact (`// wire up a full menu later`). So on a phone you can't jump to Work.
- **The custom cursor** adds a blended dot that lags behind the real pointer. It's mostly fine, but the "View ↗" bubble over cards is a design-site trope. It doesn't help an engineering reviewer.
- **The bare "S" key changes the hero scene** anywhere on the page. It's harmless, but it's a global key hijack with no visible feedback below the fold.
- **The email form** uses `action="mailto:" method="post" enctype="text/plain"`. That's unreliable: it opens the visitor's mail client, or does nothing on many setups (webmail users, Windows without a mail client). "Leave your email, I'll write back" will silently fail for a good share of people. Use Formspree, Netlify Forms or similar, or drop the form and keep the mailto link.
- **The rotating proof ticker** ("ML Engineer at / Sketchwave Studio") cycles through only three names every 3.2 s. Animating a short list makes it feel shorter. A static row of three logos or names reads better.
- Scroll-reveal fades on nearly every block, with 1.1 s transitions. Someone scrolling fast sees blank space popping in. Shorten them, or reveal only headings.

---

## 7. Top 5 changes, ranked

1. **Link real code and write one real case study.** Point each project to its own repo, or say "private, NDA" and offer a public substitute. Then write one deep MetaP or proctoring case study: problem → architecture diagram → model and data → evaluation with proper metrics (IoU/J&F, latency p50/p95 on named hardware) → your own screenshots or video → what you owned versus the team → what you'd do differently. This one change moves you from "nice-looking site" to "I want to talk to this person".

2. **Fix the credibility leaks today; they're each 5-minute fixes.** Remove the "[ Your portrait ]" and "[ Your workspace photo ]" placeholders, or add photos. Fix the LinkedIn URL. Make your title consistent ("ML Engineer Intern"). Attribute any foundation model you built on (SAM or similar). Replace the MetaP image with output from your own system if it isn't already. Swap the DatewiseNZ SVG for a real screenshot.

3. **Kill the autoplay sound and stop gating the hero on it.** Default to silent, with an optional visible toggle if you insist. Render your name instantly. Compress images to WebP and lazy-load below the fold. Drop or lazy-fetch the 5 MB MP3.

4. **Rewrite the copy for hiring managers, not clients, and move proof above the fold.** Replace "Working with me is easy" and "Have a project in mind?" with candidate framing. Put one line plus your two or three strongest proof points right under the name. For example: "ML engineer intern at Sketchwave: shipped text-prompted video segmentation in production (−35% latency). B.Tech CSE '26. Open to full-time ML / full-stack roles from [month]." Cut or shrink the "Seven fields" grid and the "designer side" section. Keep the design quality, but let it frame the engineering instead of competing with it.

5. **Make the skills list honest and match your projects.** Add the frameworks you actually used (PyTorch? ONNX? Docker? which cloud?). Remove LLMs, RAG and Agentic AI unless you add a project that uses them. A small working RAG or agent project with a repo and a short write-up would be a good addition, given the current market. Fix the mobile nav and the mailto form while you're there.

---

**Bottom line:** I'd probably move you to a phone screen *if* I went looking. You have real shipped work, a production ML internship and obvious craft. Right now, though, the site makes me dig for proof and makes me doubt the numbers, and it may start playing music while I do it. Fix #1 and #2 and this goes from "maybe" to "yes, let's talk".
"'"