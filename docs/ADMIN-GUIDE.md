# How to update the SOS website

**A step-by-step guide for the person who looks after the Students Organize For Syria website.** You do not need to know anything about code. Almost every word, picture, button and link on the site can be changed from a private, password-protected editor (the few exceptions are listed in section 12). So can the site's colours, the wording and choices on every form, the order of the home page sections, and the printable toolkit templates. You can also add new sections to any page and create brand-new pages.

> **The short version**
>
> 1. Go to **organize4syria.com/admin** and click **Sign in**.
> 2. Type the editor password.
> 3. On the left, pick one of the four groups: **Pages** · **Header, menu, footer, colours & forms** · **New pages** · **Lists**. Open the page you want.
> 4. Change the words, pictures or links.
> 5. Click **Publish**, then **Publish now**.
> 6. Wait 1 to 3 minutes and reload the website. Your change is live.

Contents

1. [Signing in](#1-signing-in)
2. [Finding what you want to change](#2-finding-what-you-want-to-change)
3. [Changing words](#3-changing-words)
4. [Changing pictures](#4-changing-pictures)
5. [Changing buttons and links](#5-changing-buttons-and-links)
6. [Lists: adding, removing and reordering](#6-lists-adding-removing-and-reordering)
7. [Publishing (making it live)](#7-publishing-making-it-live)
8. [Page by page: what is where](#8-page-by-page-what-is-where)
9. [Common jobs, step by step](#9-common-jobs-step-by-step)
10. [Bigger changes: colours, forms, sections and new pages](#10-bigger-changes-colours-forms-sections-and-new-pages)
11. [Good habits](#11-good-habits)
12. [If something goes wrong](#12-if-something-goes-wrong)
13. [For the site owner: one-time setup](#13-for-the-site-owner-one-time-setup)
14. [For developers](#14-for-developers)

---

## 1. Signing in

1. Open **https://organize4syria.com/admin** in Chrome, Safari, Edge or Firefox on a computer. (A laptop or desktop is easiest. Phones work but are cramped.) If the site owner gave you a different web address (for example one ending in `.vercel.app`), use that address with `/admin` at the end instead.
2. Click **Sign in**. The button shows a small GitHub logo: ignore it. You do not need a GitHub account, only the editor password.

   ![The editor's sign-in screen with a dark Sign in button](admin-guide/01-sign-in-button.jpg)

3. A small window opens asking for the password. Type the editor password and click **Sign in**.

   ![The password box](admin-guide/02-password-box.jpg)

4. The small window closes by itself and the editor opens.

**Good to know**

- If nothing happens when you click **Sign in**, your browser blocked the pop-up window. Look for a small "pop-up blocked" icon at the right end of the address bar, choose **Always allow pop-ups from this site**, and click **Sign in** again.
- If you type the wrong password you will see a red message. Check Caps Lock and try again. After 5 wrong tries the editor makes you wait 15 minutes.

  ![A red "That password is not right" message](admin-guide/03-wrong-password.jpg)

- You stay signed in on that computer until you sign out. To sign out, click the round person icon at the top right of the editor and choose **Log Out**. Always sign out on a shared or public computer.
- Never send the password by text or in a group chat. If you think someone else knows it, ask the site owner to change it (section 13).

---

## 2. Finding what you want to change

After signing in you see four groups on the left:

![The editor with the four groups on the left](admin-guide/04-pages-list.jpg)

| Group | What is in it |
| --- | --- |
| **Pages (words, pictures, buttons)** | One entry for every page of the site: Home, About, Our work, Campaigns, Chapters, Conferences, Media, News, Newsletter, Donate, Get involved, Contact, Toolkits, the printable toolkit templates, and the "Page not found" message. Each holds that page's headings, paragraphs, pictures and buttons, plus (on most pages) **Extra sections** you can add at the bottom. |
| **Header, menu, footer, colours & forms** | Three entries for things that appear across the whole site. **Header, menu & footer**: the green bar at the very top, the logo, the main menu, the footer text and links, and what shows up on Google and when the site is shared. **Colours**: the site's eight colours. **Forms (questions and messages)**: the wording, choices and thank-you messages of every form. |
| **New pages** | Pages you create yourself, built from sections (section 10). |
| **Lists (chapters, statements, people, settings)** | Repeating items: chapters, official statements, past campaigns, conferences, press articles, board members, founders, the donate-page photo boxes, plus **Site settings** (contact email, Instagram, Facebook, organizing-guide link). |

For example, **Header, menu, footer, colours & forms** has three entries:

![The Header, menu, footer, colours & forms group, with its three entries](admin-guide/22-site-group.jpg)

Click a group, then click the item you want. The editor opens with every field on that page, in the same order they appear on the website, top to bottom.

![The Home page open in the editor, with Section order at the top](admin-guide/05-home-page-editor.jpg)

**Tip:** each field has a grey name above it, and many have a short hint under them explaining what they do. "(optional)" means you can leave it empty; usually an empty field simply hides that thing on the website.

---

## 3. Changing words

Click in a box and type, exactly like in an email.

Big headings and some paragraphs understand three simple tricks:

| You type | The website shows |
| --- | --- |
| Press **Enter** in the middle of a heading | The heading breaks onto a new line at that spot |
| `*words in single stars*` | Those words in the site's accent style (for example the green second line of "Born from urgency. *Built for what's next.*"; on green or dark backgrounds it shows light green) |
| `**words in double stars**` | Those words in **bold** |

For example, the About page heading is typed as:

```
Born from urgency.
*Built for what’s next.*
```

Some fields fill in values for you. Where the hint mentions them, you can type:

- `{active}`: the number of active chapters (counted automatically from the chapter list)
- `{past}`: the number of past chapters
- `{location}`: a chapter's city and state (on each chapter's page)

So "Explore {active} active chapters" shows as "Explore 14 active chapters", and stays correct when chapters are added.

**Google and browser tab text.** Most pages start with two fields: **Browser tab title (and Google title)** and **Google description**. These do not show on the page itself; they are what people see on the browser tab, in Google results, and in link previews. Keep the title short and include "Students Organize For Syria".

---

## 4. Changing pictures

Picture fields show the current picture with two buttons under it:

![A picture field with "Choose different image" and "Remove image" buttons](admin-guide/06-picture-field.jpg)

**To replace a picture**

1. Click **Choose different image** (or **Choose an image** if the field is empty).
2. A window opens with all pictures already uploaded. Either click one you want, then **Choose selected**, or click **Upload** at the top right and pick a file from your computer. After it uploads it is selected for you; click **Choose selected**.
3. Fill in the description box under the picture (its name ends in "description", for example **Picture description** or **Logo description**). Describe what is in the picture (for example "Students holding a banner at a campus rally"). Blind visitors' screen readers read this out, and Google uses it.
4. Publish (section 7).

**To remove a picture:** click **Remove image**. On most pages the spot then disappears or shows a placeholder.

**Picture tips**

- Use JPG or PNG files under 1 MB. Phone photos are often 3 to 8 MB: shrink them first (on a Mac, open in Preview → Tools → Adjust Size → width 1600; on Windows, open in Photos → ⋯ → Resize → "M").
- Name files clearly before uploading, with no spaces, for example `chicago-rally-2025.jpg`.
- Only use pictures SOS made or has permission to use. Never copy pictures from Google, Pinterest or other websites.
- Do not post photos where people can be recognised unless they agreed, especially at protests.
- Logos are best as PNG files with a transparent background.

---

## 5. Changing buttons and links

Buttons and links have two boxes: **Button text** (the words people see) and **Goes to (link)** (where it takes them):

![A button with "Button text" and "Goes to (link)" boxes](admin-guide/07-button-field.jpg)

What to type in **Goes to (link)**:

| To link to… | Type | Example |
| --- | --- | --- |
| A page on this website | `/` and the page's name | `/donate`, `/about`, `/chapters` |
| A section further down a page | the page, then `#` and the section | `/media#statements` |
| Another website | the full address starting with `https://` | `https://www.instagram.com/organize4syria/` |
| An email address | `mailto:` and the address | `mailto:sos@organize4syria.com` |

The pages on this site are: `/` (home), `/about`, `/our-work`, `/campaigns`, `/chapters`, `/conferences`, `/media`, `/news`, `/newsletter`, `/donate`, `/get-involved`, `/contact`, `/toolkits`. Special links that open a particular form: `/get-involved?form=member#apply` (join form) and `/get-involved?form=chapter#apply` (start-a-chapter form).

- Links to other websites open in a new tab automatically.
- **To hide a button, empty both boxes.** To bring it back, fill both in again.
- After publishing, click the link on the live site to check it goes to the right place.

---

## 6. Lists: adding, removing and reordering

Many things are lists: menu links, chapters, timeline entries, gallery pictures, value boxes and so on. They all work the same way.

![The chapter list, showing items with an arrow, a drag handle and an X](admin-guide/10-chapters-list.jpg)

- **Open or close an item:** click the **›** arrow on its left.
- **Add an item:** click **Add …** at the top right of the list (for example **Add chapter**). The new item appears at the bottom; fill it in.
- **Delete an item:** click the **✕** on its right. (Nothing is gone from the website until you publish, and even then it can be restored, see section 12.)
- **Move an item:** drag it by the **═** handle in the middle of its top bar. For most lists, the order in the editor is the order on the website. (Chapters are the exception: the site sorts them alphabetically.)

---

## 7. Publishing (making it live)

Nothing you type is public until you publish.

1. When you change anything, the top of the screen says **UNSAVED CHANGES** in red.

   ![The Publish button with its "Publish now" option](admin-guide/09-publish-now.jpg)

2. Click **Publish**, then **Publish now**.
3. The top changes to **CHANGES SAVED** and **Published**.
4. The website rebuilds itself. Wait **1 to 3 minutes**, then open the page on the live site and reload it. If it still looks old, do a hard refresh: **Ctrl + Shift + R** on Windows, **Cmd + Shift + R** on a Mac.

**Good to know**

- You can change many fields on one page and publish once.
- Each page/list is published separately. If you change the Home page and the Chapters list, publish each one.
- If you leave a page with unsaved changes, the editor asks whether to leave. Click **Cancel** and publish first if you want to keep them.
- Every publish is saved in a history with the date and time, so the site owner or a developer can bring back an earlier version (section 12). In the editor itself, you undo a change by changing it back and publishing again.

---

## 8. Page by page: what is where

**Pages (words, pictures, buttons)**

| Editor entry | What you can change on that page |
| --- | --- |
| **Home page** | 1. Top of the page: the small tags, the big logo, the sentence and green button, the "Explore chapters" link, the big picture and its dark label, the red "Start a chapter" box, the three points in the dark strip and the "Our story" link. 2. The moving text banner. 3. "The movement": the big opening sentence, the picture, heading, paragraphs and link. 4. "Our work": the intro and the three coloured cards (label, heading, text, arrow link). 5. The chapters section heading, text and buttons. (The moving campus cards come from **Lists → Chapters**.) At the very top of this entry, **Section order** lets you reorder or hide the parts numbered 2 to 5 above (how to: section 10). |
| **About page** | Heading, opening paragraphs, the whole "Our story" timeline (add, remove, reorder entries, each with an optional link), the mission entry, the four value boxes, the people-section headings and the "Meet the founders" button, the closing sentence and button. (People come from **Lists → Current board** and **Lists → Founders**.) |
| **Our work page** | Heading, intro, the four work areas, the "How the movement works" heading, the three pillars, the bottom note. |
| **Campaigns page** | Heading, intro, the "active campaign" box (words and button), the archive headings and note. (Campaigns come from **Lists → Past campaigns**.) |
| **Chapters page (and each chapter's own page)** | Chapter page heading, intro, search box words, directory headings, the "revive a past chapter" note and link, the message when a search finds nothing. Also the words used on **every** chapter's own page (headings, sentences, buttons). (Each chapter's name, city, logo, Instagram and email are in **Lists → Chapters**.) |
| **Conferences page** | Heading, intro, "Explore speakers" button text, the picture at the bottom, the bottom heading and button. (Conferences come from **Lists → Conferences**.) |
| **Media page** | Heading, the gallery heading and text, **all gallery pictures and captions** (add, remove, reorder), statement and press headings, the two boxes at the bottom. |
| **News page** | Heading, intro, statement headings, the bottom section and its two buttons. |
| **Newsletter page** | Heading, intro, the four "what you'll get" items, the "How often" and "Your privacy" answers, the "Recent statements" heading and link. (The three cards are the top three in **Lists → Official statements**.) |
| **Donate page** | Heading, intro, left-side words, the giving box heading and text, **the amount buttons**, which amount is selected first, an **online checkout link** (see section 9), the "checkout opens soon" note, a **tax note**, and the "Where your money goes" heading. (The three photo boxes are in **Lists → Donate page photos**.) |
| **Get involved page** | Heading, intro, the five "ways to get involved" boxes (heading, text, link), the organizing-guide box words, and the heading above the join/start forms. |
| **Contact page** | Heading, intro, the left-side heading and text. |
| **Toolkits page** | Heading, intro, every section name and heading, the steps to start a chapter, the naming rules, the mission statement and short description people copy, the brand kit link and button, the bottom contact box. |
| **Toolkit printable templates** | The four printable templates (meeting agenda, event checklist, campaign worksheet, semester report): their titles, summaries and every line, checklist item, question and table. Add a template and it gets its own printable page and download (section 10). |
| **"Page not found" message** | What people see if they follow a broken link. |
| **Every page except "Page not found" and the toolkit templates** | **Extra sections at the bottom of this page**: add your own sections (section 10). |

**Header, menu & footer** (in the **Header, menu, footer, colours & forms** group; shows on every page)

![The Header, menu & footer editor](admin-guide/11-header-menu-footer.jpg)

- **Green bar at the very top:** its text and link. Empty both to hide the bar.
- **Logo in the header** (also used on the printable toolkit pages).
- **Main menu:** the links across the top (and inside the **Menu** button on phones). Add, remove, rename or reorder them.

  ![The main menu list](admin-guide/12-main-menu.jpg)

- **Button at the end of the menu** (the green "Take action" button).
- **Logo in the footer** (use a light-coloured logo, the footer is dark), **footer text** (Enter = new line), **footer links**, the **copyright line** and the small line at the bottom right.
- **Home page Google title and description**, and the **picture shown when the site is shared** on social media or in a text message (1200 × 630 pixels is best).
- **Legal name** and **EIN**, shown on the Donate page and in the toolkit.

**Lists (chapters, statements, people, settings)**

![The Lists group](admin-guide/15-lists.jpg)

| List | Notes |
| --- | --- |
| **Site settings** | Contact email (shown across the site), Instagram handle (no @), Facebook link, organizing-guide link (empty hides that box). Website form messages always go to sos@organize4syria.com whatever is typed here. |
| **Chapters** | Every chapter, active or past. The site sorts and counts them automatically. |
| **Past campaigns** | Name, partner or tagline, short description. Order here = order on the site. |
| **Official statements** | Date, title, one-sentence summary, link. **Keep newest at the top**: the top three are featured on the Newsletter page. |
| **Donate page photos** | The three "Where your money goes" boxes: heading, caption, photo, photo description. |
| **Current board** | Name, role, short bio, photo. Shows on About above the founders. While the list is empty, the founders are shown open; once a board member is added, the founders fold behind the "Meet the founders" button. |
| **Founders** | Name and short bio. |
| **Conferences** | Year, city, dates, theme, speakers. Newest first. |
| **Press coverage** | Publication, headline, link. |

---

## 9. Common jobs, step by step

**Change the main heading on the About page**

1. Pages → **About page**.
2. In **Big heading at the top**, change the words. Keep `*stars*` around the second line if you want the accent style.
3. Publish → Publish now.

**Replace the big picture on the Home page**

1. Pages → **Home page** → section **1. Top of the page**.
2. Under **Big picture on the right**, click **Choose different image** → **Upload** → pick your file → **Choose selected**.
3. Publish → Publish now.

**Add a picture to the Media page gallery**

1. Pages → **Media page** → **Gallery pictures** → **Add picture**.
2. Choose the image, type a description and a caption.
3. Drag it to where you want it in the list. Publish.

**Add a new chapter**

1. Lists → **Chapters** → **Add chapter**.
2. Fill in **School name**, **City and state**, and set **Status** to **Active**. Optional: short name, abbreviation, Instagram (no @), a chapter-owned email, school logo.
3. Publish. The chapter gets its own page automatically.

Good to know:

- A chapter that stops meeting: change **Status** to **Inactive (past chapter)** rather than deleting it.
- Never put a student's personal email or phone number on the site.
- Renaming a school changes its page address, so old links to it stop working. Fix typos freely; for a real rename, tell a developer.

**Post a new official statement**

1. Lists → **Official statements** → **Add statement**.
2. Fill in the date (as it should appear, e.g. `Dec 10, 2024`), title, one-sentence summary and the link to the post (`https://…`). In **Where the link goes**, choose **Instagram post**.
3. **Drag it to the top of the list.** Publish.
4. If it is a milestone, you can also add it to the About page timeline (Pages → About page → Timeline entries → Add timeline entry).

**Add a board member**

Lists → **Current board** → **Add board member** → name, role, bio, square photo (optional, only with their permission) → Publish.

**Add or rename a menu link**

Header, menu, footer, colours & forms → **Header, menu & footer** → **Main menu** → **Add menu link** (or open an existing one) → text and link (e.g. `/donate`) → drag into position → Publish. Do the same in **Footer links** if it should appear in the footer too.

**Turn on online donations**

When SOS has an online donation page (PayPal, Stripe, Givebutter, Zeffy, etc.):

1. Pages → **Donate page**.
2. Paste the full `https://` address into **Online checkout link**. Optionally change **Online checkout button text**.

   ![The Donate page fields for the checkout link and notes](admin-guide/13-donate-checkout.jpg)

3. Add the board-approved **Tax note** if you have one.
4. Publish. A green "Give online" button now appears in the giving box, and the "checkout opens soon" note disappears.

**Change the contact email, Instagram or Facebook**

Lists → **Site settings** → change it → Publish. It updates everywhere on the site at once.

**Hide something for now**

Empty the field (or both boxes of a button) and publish. To bring it back, type it in again. For lists, remove the item.

**Edit the About page timeline**

![The About page timeline entries](admin-guide/14-about-timeline.jpg)

Pages → About page → **Timeline entries**. Each entry has a year, a place or date, a heading, text and an optional link. Drag to reorder.

---

## 10. Bigger changes: colours, forms, sections and new pages

### Change the site's colours

**Header, menu, footer, colours & forms → Colours.** The site uses eight colours. Each one has a swatch: click it to pick a new colour, or type a colour code such as `#36592c` in the box. The change applies everywhere that colour is used.

![The Colours entry with eight colour swatches](admin-guide/16-colours.jpg)

| Colour | Where it shows | Original code |
| --- | --- | --- |
| Main green | Buttons, links and highlighted words | `#36592c` |
| Green sections: lighter end | The green sections' shading (top left) | `#4f7a3d` |
| Green sections: darker end | The green sections' shading (bottom right), the bar at the very top, and several dark-green sections (Media gallery, Get involved guide box, toolkit mission box) | `#233d1c` |
| Red | The small ✦ star symbols, red boxes and red sections (not the `*starred*` words, which use Main green) | `#8c0011` |
| Black | Text, dark sections and the footer | `#1b1c1a` |
| Page background | The off-white background of every page | `#f3f0ea` |
| Second background | The warm beige used for alternate sections | `#e4ddcc` |
| Light green | Small highlights on dark or green backgrounds | `#c3cfac` |

To undo, type the original code back in and publish. Keep text readable: the page background must stay light and "Black" must stay dark. If a colour change looks wrong, change it back.

### Change the wording on the forms

**Header, menu, footer, colours & forms → Forms (questions and messages).** There is one part for each form: Contact, "Join a chapter", "Start a chapter", Newsletter sign-up and Donate. A last part, **Messages while sending**, covers the messages everyone sees ("Sending…", "Please fix the highlighted fields", and so on).

![The Forms entry with one part per form](admin-guide/17-form-wording.jpg)

Open a form with its **›** arrow. For each form you can change:

- the small label at the top and the small text at the top right of the form box;
- each question's label and the grey example text inside the box (for example "e.g. UCLA");
- the send button;
- the thank-you heading and text people see after sending, and the "send another" button;
- the small print under the form.

**Choices** in drop-down lists are editable too:

- **Contact form → Topic choices:** the choices in "What can we help with?". Add, remove, rename or reorder them. The **Shortcut** is a short word used in links: `/contact?topic=press` opens the form with that topic already picked. Leave it as it is unless you also change the links that use it.
- **"Join a chapter" form → Role choices:** the choices in "How would you like to participate?".

Some fields fill in values for you, for example `{firstName}` in the newsletter thank-you heading, `{amount}` on the donate button and `{email}` in the small print. Keep the curly brackets exactly as they are.

What stays fixed: *which* questions each form asks (name, email and so on), which ones are required, and where the messages are sent. These need a developer, because the delivery system depends on them.

### Reorder or hide sections on the Home page

**Pages → Home page → Section order** (the very first field).

![The Section order list on the Home page](admin-guide/18-section-order.jpg)

- Drag sections by the **═** handle to change their order. The section numbers on the page ("01", "02"…) update by themselves.
- Click **✕** to hide a section. To bring it back, click **Add section** and choose it. Keep at least one section in the list: if the list is empty, all sections show.
- The top of the page (logo, photo and buttons) always stays first. Your **Extra sections** (section below) cannot be hidden this way: if "My extra sections" is not in the list, they show at the very bottom of the page. Put "My extra sections" in the list to choose where they go.

### Add a new section to any page

Every page (except "Page not found" and the toolkit templates) ends with **Extra sections at the bottom of this page**. Click **Add section** and choose a kind:

![The Add section menu showing the kinds of section](admin-guide/19-add-section.jpg)

| Kind | What it looks like |
| --- | --- |
| **Text (heading + paragraphs + buttons)** | A heading, paragraphs and up to two buttons |
| **Text next to a picture** | The same, with a picture on the left or right |
| **Big picture** | One wide picture with a caption |
| **Row of boxes** | A heading and a row of boxes, each with a title, text, an optional picture and an optional link |
| **Big quote** | A large quotation with the name of the person |
| **Video (YouTube or Vimeo)** | A YouTube or Vimeo video: paste its normal address, for example `https://www.youtube.com/watch?v=…` |

Every kind has a **Background colour** choice (cream, darker cream, green, red or black) and an optional small label. In paragraphs, leave an empty line between paragraphs; `*stars*` and `**double stars**` work as in section 3. Drag sections to reorder them, and use **✕** to remove one.

### Edit or add a printable toolkit template

**Pages → Toolkit printable templates.** You see the list of templates:

![The toolkit templates list](admin-guide/20-toolkit-templates.jpg)

Open one with its **›** arrow. Each template has a title, a short name, a one-sentence summary, a page address and a list of **Sections**. Each section has a heading, an optional note and a **Kind of section**:

- **Fill-in lines:** each line becomes "Label: ________".
- **Checklist:** each line becomes a tick box.
- **Questions with space to write:** each line becomes a question with room for the answer.
- **Table:** type the column names and choose how many empty rows to print.

The printable page and its **Download .md** button (a plain-text copy people can edit) update automatically from these words. A new template appears on the Toolkits page with its own printable page at `/toolkits/<page address>`. Do not change the page address of an existing template, because old links would stop working.

### Create a brand-new page

Click **New pages** in the list on the left, then the **New pages** entry (the group and the entry have the same name), then **Add page** at the top right. Click the **›** arrow on the new item to open it.

![A new page being made, with the Add section menu open](admin-guide/21-new-page.jpg)

1. Type the **Page title** (the big heading; `*stars*` give the accent colour).
2. **Page address:** lower-case words with dashes, for example `spring-campaign`. The page will be at `organize4syria.com/spring-campaign`. Leave it empty to make it from the title. Do not reuse a built-in page name such as `about` or `donate`; the built-in page always wins.
3. Optional: a small label above the heading, a short intro, a heading background (cream, green or red), and the Google title and description.
4. Under **Sections**, click **Add section** and build the page from the same kinds of section as above.
5. Publish. After 1 to 3 minutes the page is live.
6. **To put it in the menu**, go to Header, menu, footer, colours & forms → Header, menu & footer → **Main menu** → **Add menu link**, and type `/spring-campaign` (your page address) as the link.

To delete a page, click its **✕** and publish. Remove its menu link too.

---

## 11. Good habits

- **Check the live page after every publish.** Give it 1 to 3 minutes.
- **Keep the official name exact:** "Students Organize For Syria" (capital F), then "SOS".
- **Only publish facts the board has approved.** No invented numbers or claims.
- **No personal information about students** (personal emails, phone numbers, home towns) anywhere.
- **Pictures must be cleared for use** and should have a description.
- **The mission statement is board-approved.** Change it only with board approval.
- **One person edits a page at a time.** If two people change the same page at once, the second publish can overwrite the first.

---

## 12. If something goes wrong

**I clicked Sign in and nothing happened.**
Your browser blocked the pop-up. Allow pop-ups for the site (icon at the right of the address bar) and try again.

**"That password is not right."**
Check Caps Lock and spelling. After 5 tries, wait 15 minutes. If you have forgotten it, ask the site owner.

**"Sign-in did not work … not set up yet."**
The one-time setup (section 13) has not been finished. Send the message to the site owner.

**I published but the site did not change.**
Wait 3 minutes and do a hard refresh (Ctrl/Cmd + Shift + R). Still old? Ask the site owner to look at Vercel → Deployments. If the newest one says **Error**, change the field back and publish again, then tell a developer what you changed.

**I made a mistake / deleted something.**
Change it back and publish. If you cannot remember what it was, every publish is saved in the history on GitHub ("Content: update …"), and a developer or the site owner can bring back any earlier version, or roll the whole site back in Vercel (Deployments → last good one → **⋯ → Promote**).

**The editor shows "Error loading the CMS configuration".**
Something in the editor's setup file was changed by mistake. Contact a developer.

**What the editor does not change** (ask a developer): fonts and the layout of the built-in sections; which questions each form asks and where form messages are emailed; new *kinds* of section beyond the six in section 10; page addresses of the built-in pages.

---

## 13. For the site owner: one-time setup

This part is for Rami or whoever manages the Vercel and GitHub accounts. It takes about 15 minutes and is done once.

### A. Turn on the password sign-in (recommended)

The editor saves changes into the website's GitHub repository, so it needs a GitHub "key" (token). The owner makes the key once; editors only ever need the password.

1. **Create the key.** Sign in to GitHub as an account that can write to `RamiDari15/SOS`, then go to https://github.com/settings/personal-access-tokens/new (Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token).
   - **Token name:** `SOS website editor`
   - **Expiration:** the longest you are comfortable with (for example 1 year). Put a reminder in your calendar to renew it.
   - **Repository access:** **Only select repositories** → `RamiDari15/SOS`.
   - **Permissions → Repository permissions → Contents:** **Read and write**. (Metadata: Read-only is added automatically.) Nothing else.
   - Click **Generate token** and copy it (it starts with `github_pat_`). GitHub shows it only once.
2. **Choose the editor password.** At least 12 characters; a short sentence works well, for example `olive-branch-rally-2026!` (do not use this example). Keep it in a password manager.
3. **Add both to Vercel.** Vercel → the SOS project → **Settings → Environment Variables** → add, for **Production**:
   - `ADMIN_PASSWORD` = the password
   - `ADMIN_GITHUB_TOKEN` = the token
4. **Redeploy:** Vercel → **Deployments** → newest → **⋯ → Redeploy**.
5. **Test:** open `/admin`, click **Sign in**, type the password, change one word on the Contact page, publish, check the live page, and change it back.
6. **Give the password to the person who will edit the site**, in person or by phone, together with this guide.

**Changing the password** (for example when an editor leaves): change `ADMIN_PASSWORD` in Vercel and redeploy. Anyone who was signed in stays signed in on their own computer until they sign out, so if someone should lose access immediately, also delete the token on GitHub (Settings → Personal access tokens → Delete), make a new one, put it in `ADMIN_GITHUB_TOKEN`, and redeploy.

**When the key expires** the editor will say it cannot save. Make a new token (step 1), replace `ADMIN_GITHUB_TOKEN`, redeploy.

Changes made with the password show up in the GitHub history under the account that created the token.

### B. Optional: GitHub sign-in for people with their own GitHub accounts

The editor can also let people sign in with their own GitHub account (each change is then recorded under their own name). If both are set up, the password window shows a small "Sign in with GitHub instead" link.

1. GitHub → Settings → Developer settings → OAuth Apps → **New OAuth App** (https://github.com/settings/applications/new): name `SOS website editor`, homepage `https://organize4syria.com`, callback `https://organize4syria.com/api/admin-auth/callback` (use the real live address, e.g. the `.vercel.app` one until the domain moves).
2. Copy the Client ID; generate and copy a client secret.
3. In Vercel add `GITHUB_OAUTH_CLIENT_ID` and `GITHUB_OAUTH_CLIENT_SECRET`, then redeploy.
4. Add each person as a collaborator with **Write** access: GitHub → repository → Settings → Collaborators.

### C. Where things live (owner reference)

| What | Where |
| --- | --- |
| Editor password and key | Vercel → Settings → Environment Variables: `ADMIN_PASSWORD`, `ADMIN_GITHUB_TOKEN` |
| GitHub sign-in (optional) | `GITHUB_OAUTH_CLIENT_ID`, `GITHUB_OAUTH_CLIENT_SECRET` |
| Form email delivery | `RESEND_API_KEY` and `FORMS_FROM_EMAIL` (or `FORMS_WEBHOOK_URL`, or `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`) |
| Website address | Vercel → Settings → Domains |
| See or undo a publish | Vercel → Deployments (each publish appears here; **⋯ → Promote** an older one to roll back) |

The editor only works on the live site address (organize4syria.com, or the main `.vercel.app` address until the domain is switched). Preview links behind a Vercel login do not work with it.

---

## 14. For developers

- **Editor:** [Decap CMS](https://decapcms.org) 3.16.3, loaded from unpkg in `public/admin/index.html` and configured in `public/admin/config.yml` (GitHub backend, `publish_mode: simple`, commits straight to `main`; Vercel redeploys).
- **Content files:** `content/pages/*.json` (one per page), `content/site.json` (header, menu, footer, SEO defaults, legal name/EIN), `content/theme.json` (CSS colour variables, injected as `:root` in `app/layout.tsx`, hex values only), `content/forms.json` (all form wording, contact topics and member roles, read by `app/Forms.tsx` and `app/lib/forms.ts`), `content/toolkit-templates.json` (printable templates; `.md` downloads are generated by `app/toolkits/[slug]/download/route.ts`, old `/toolkit/docs/*.md` links redirect there), `content/extra-pages.json` (owner-made pages, rendered by `app/[slug]/page.tsx`), and the lists in `content/*.json`. Extra sections and new-page sections are rendered by `app/Blocks.tsx` (`app/styles/blocks.css`). Home section order is `sectionOrder` in `content/pages/home.json`. Pages import the JSON directly and render it with the helpers in `app/lib/content.tsx`:
  - `Rich` renders editor text: newline → `<br>`, `*x*` → `<i>`, `**x**` → `<b>`/`<strong>`.
  - `fill` swaps `{active}`, `{past}`, `{location}`, `{guide}`, `{legalName}`, `{ein}`, `{email}`.
  - `link`/`linkProps` turn `{label, url}` objects into links (empty = hidden; `https://` = new tab).
  - `str`/`arr` make every field tolerant of being emptied or removed in the editor.
- **Sign-in:** `app/api/admin-auth/route.ts` (GET shows the password box or starts GitHub OAuth; POST checks the password) and `app/api/admin-auth/callback/route.ts`, helpers in `app/lib/admin-auth.ts`. Password check is constant-time; 5 failures per IP lock for 15 minutes (in-memory, per instance); `ADMIN_PASSWORD` under 12 characters is refused; cross-origin POSTs are rejected. On success the popup hands Decap the `ADMIN_GITHUB_TOKEN` via Decap's postMessage handshake, so keep that token fine-grained to this one repo with Contents read/write only.
- **Uploads:** general media to `public/uploads/`; chapter logos to `public/college-logos/`; donate photos to `public/donate/`.
- **Still code-only:** fonts and layout CSS (`app/globals.css`, `app/styles/`), which fields each form has and their validation (`app/lib/forms.ts`, `app/api/forms`), chapter redirects (`next.config.ts`).
- **Editor config:** `public/admin/config.yml` is large; the Pages/site/new-pages collections were generated by a script, but are plain YAML and safe to edit by hand. `public/admin/index.html` relabels the config response as YAML because Decap ignores it otherwise and some hosts serve `.yml` as `application/octet-stream`.
- **Local editing:** `npx decap-server` plus `npm run dev`, then open `/admin/index.html` on the dev address; `local_backend` writes to your working copy. To try the password box locally, put `ADMIN_PASSWORD` and `ADMIN_GITHUB_TOKEN` in `.dev.vars` (git-ignored).
- **Adding a field:** add it to the JSON file, to the matching entry in `config.yml` (field `name` = JSON key), and read it in the page with `str()`/`arr()`/`link()`. `npm test` checks every `file:` in the config parses and that each page JSON is wired in.
