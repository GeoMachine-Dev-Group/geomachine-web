---
title: "Private AI: when your data cannot leave the building"
description: "The three real options for using AI with sensitive data, what we run locally ourselves, and what it taught us about when a private model pays off."
pubDate: 2026-09-14
updatedDate: 2026-11-30
pillar: "IA"
relatedService: "IA-04"
draft: false
---

There is a specific moment where a public AI assistant stops being an option for a business: when the text you would paste into it is not yours to paste.

Client records. Medical or legal files. Salaries. A supplier contract with a confidentiality clause. In every one of those cases the question is not whether the model is good. It is whether you are allowed to send that text to a third party at all.

**The short answer:** for most businesses a business plan with a data-processing agreement is enough. AI on your own machine pays off in two cases: when the data cannot leave, by law or by contract, or when the same questions are asked of the same documents every day. At twenty questions a week it does not pay off: the paid plan costs less than buying and maintaining a machine.

## The three real options

1. **Public assistant, free or personal plan.** Fine for what is already public or invented: drafting a generic email, brainstorming names, rewriting a paragraph. Not for anything that identifies a person or a client.
2. **Business plan or API with a data-processing agreement.** The provider commits contractually not to train on your data. This is legitimate and it is what most companies use. It still means your data leaves the building on every request.
3. **A model on your own machine.** The data never leaves. In exchange you buy the hardware and you own the maintenance.

Most businesses need option 2. This article is about when you need option 3, and what we learned running it.

## What we run ourselves

On a desktop with an AMD Radeon RX 7900 GRE (16 GB of graphics memory), we set up local AI in August 2026. On 30 November 2026 we reinstalled it and measured all of it again:

- **Questions over our own notes.** The working notes for every project, client and project details included, are indexed on that machine: 558 notes split into about 7,700 chunks of text. A search step finds the six most relevant chunks and a 14B Qwen3 model answers only from them, citing the note each fact comes from. Neither the notes nor the questions leave the machine. It is the same setup a company needs to ask questions of its contracts or its internal manual.
- **An interface in the browser.** Day to day we use DSH, an agent interface that runs on the same machine, opens in the browser and is connected to the local models. It also shows the model's reasoning before the answer, so you can see why it answers what it answers.
- **You decide who gets in.** In our case one person uses it, so the model server and the interface only answer the machine itself, and the interface also asks for a session key. After any configuration change, a script locks the model server down again. For a team of several people it is opened to the office network, but under control: each person with their own login and password, only authorised machines, an encrypted connection and a VPN for anyone working from outside, instead of leaving it open to the internet. You also decide which documents each person can query. What you do not do is leave it open to anyone who joins the Wi-Fi.
- **The model fits on the card.** Qwen3 14B takes about 11 GB including its working memory, loads in 9 seconds and writes at about 45 tokens per second (a token is about a syllable or a short word).
- **And models bigger than the card.** Qwen3 30B weighs 19 GB and does not fit in 16: 82% runs on the card and the rest in system memory, about 6 GB of RAM. It works, and it even writes faster, at about 64 tokens per second, because it is a "mixture of experts" model and only part of it works on each word.
- **Video too.** The same card runs ComfyUI with LTX 2.3, a 22B video model, for short clips without uploading anything to an outside service: a product animation or a background for an ad, for example.

![DSH running locally with Qwen3 14B writing a closure notice for a repair shop: 27 seconds, 37 tokens per second](/images/blog/dsh-qwen3-local.webp)

## What we measured

We asked our notes 23 questions: 20 with an exact answer we knew was there (a commission rate, a limit, a time window, a configuration variable) and 3 traps whose answer is in no note at all. On the traps, what matters is that the model says "I don't know" instead of inventing something.

| Setup | Correct | Invented | Traps rejected |
|---|---|---|---|
| Qwen3 14B with the search we had (meaning only) | 12 of 20 | 0 | 3 of 3 |
| Qwen3 14B with meaning and exact-word search combined | 17 or 18 of 20 | 0 | 3 of 3 |
| Qwen3 30B, split with RAM, same search | 19 of 20 | 0 | 3 of 3 |

With the 14B each answer takes about 3 seconds. With the 30B, about 13: it gets more right, but it reasons before answering and the part running in RAM slows it down.

The first round showed where the problem was. On the 8 questions it missed, the model invented nothing: seven times it said the answer was not in the notes, and once it gave the figure with a hedge. In those seven it was right, because the search step had not handed it the chunk with the answer: it was in the index, but below the top six, between positions 7 and 33. The fix was not a different model but a different search. We switched to another search model (bge-m3, which handles Spanish and Russian better) and combined it with exact-word search, which catches what meaning-based search skips: a variable name, a figure, a code. That took it from 12 to 17 or 18 correct answers (we ran it twice: the model does not answer exactly the same way each time) with none invented, even though the notes had grown from about 1,640 to about 7,700 chunks in the meantime, which makes searching harder. On the ones it still misses, it answers that the notes do not say.

## What it taught us

**1. A local model is not as good as the big paid ones.** The open models that fit on a 16 GB card are behind the best commercial models, and anyone who says otherwise is selling you something. We saw it when we trained a smaller model to write business listings: it was fast, but it invented facts, so we kept a bigger one. What you gain from private AI is not quality. It is that the data stays put, the cost is fixed, and nothing stops working because a provider changed its pricing or its terms.

**2. Installing the model is the easy part.** Getting a model running takes an afternoon. The actual project is everything around it: indexing your documents so it answers about *your* business and not about the world in general, checking with control questions that it finds what it should, an interface the team will actually open, deciding who can see what, and not leaving it exposed to the network. Our biggest improvement came from the search step, not from the model.

**3. Fitting in memory is not enough.** We also tried gpt-oss, a 20B model that should have fitted on the card: 12.5 of the 16 GB. It did not start on either of two attempts. Before buying hardware for a particular model, test that model on that card. And memory has to be shared: at first each answer took 9 seconds because the server only allowed one loaded model, so the search model and the answering model kept swapping on the card; allowing two at once brought it down to 3. With the 30B, which fills the card and part of the RAM, we ran out of memory with the browser open and the system closed programs twice in one day. So we size the context to what the task needs and check free RAM before loading a big model.

**4. Training the model helps with some things and not others.** An open model can be fine-tuned on your own examples so it writes in your style, always follows the same format, or does a repeated task faster. We tried it: we fine-tuned a 14B model on 272 business descriptions, on a free Kaggle GPU. It came out three times faster than the big model (1 second per listing against 3), but it got 5 of 9 real listings wrong, including inventing services the business did not offer; the big model got 1 of 9 wrong. It was a first attempt: with more examples, fixing the bad ones and repeating the training while measuring each round, a model like that can be brought to the point where it gets its task right. We stopped there because the big model already did that job well. What we learned: to make the AI know about your business, what works is search over your documents, not training. Training pays off when the task is always the same and you have hundreds of good examples, and only after testing it against control questions. [We help with that too](/en/services/#ia): preparing the examples, training, and measuring whether it really improves before putting it to work.

## Where it pays off and where it does not

**It pays off** in two cases:
- When **the data cannot leave**, by law or by contract: clinics, law firms, accountants, any company holding client data that does not want to depend on someone else's privacy policy.
- When **the same questions get asked of the same documents every day**: a team searching contracts, a support desk answering from a manual, anyone extracting data from invoices or forms. Volume is what makes owning the machine worth it.

**It does not pay off** with occasional use. Twenty questions a week through a business plan with a data agreement costs less than buying and maintaining a machine for it. Own the hardware when the alternative would cost more, or when the data genuinely cannot leave, not because owning a server feels safer.

## What it costs

For comparison, the business plans of the two most used assistants, at the prices they listed on 30 November 2026:

| Option | Price | 5 people, one year |
|---|---|---|
| ChatGPT Business | €21 per user per month billed yearly (€26 monthly), minimum 2 users | €1,260 |
| Claude Team | €18 per user per month billed yearly (€21.04 monthly), 2 to 150 people | €1,080 |
| AI on your own machine | The graphics card once, plus setup and maintenance | Depends on the machine you already have |

- **Hardware.** Graphics memory decides everything, because the model has to fit in it. Our 16 GB card cost 650 to 680 € about two years ago. 16 GB holds 8B to 14B models entirely, which is enough for classification, summarising, extraction and internal search. Bigger models also run split between the card and system RAM: our 30B gets more right, but takes about four times longer and needs plenty of free RAM; with 32 GB and other programs open it is tight. A 24 GB card would hold it whole. Buy the memory, not the benchmark score.
- **Setup.** That is the [private AI service](/en/services/#ia); the current price is on the services page. If you do not know what to buy yet, a [hardware audit](/en/services/#sys) tells you which card and which model fit before you spend anything.

A paid plan answers better and there is nothing to maintain. Owning the machine makes sense when the data cannot leave or when volume makes the plan cost more, not because of the price of the card.

## What does not change

It is still AI: it makes mistakes, important decisions need a person checking them, and quality depends on the model you install. Private AI changes where the data lives, not what the AI can do.

---

**Handling data that should not leave your company?** Tell me about your case and I will tell you which of the three options fits, even if the answer is that you do not need private AI at all. [See the service here](/en/services/#ia).
