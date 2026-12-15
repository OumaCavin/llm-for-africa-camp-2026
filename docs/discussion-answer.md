# Discussion answer: ask every time, or only when unsure?

Day 1's discussion question, with the answer this repository argues for and the evidence behind
it.

> The language-ID model confused isiZulu with other Nguni languages. Should the translator ask
> the user which language they speak every time, or only when its confidence is below the gate?
> Who is harmed by each choice?

---

## The short answer

**Ask only when the model's confidence is below the gate, but make the override cheap and always
available.** The gate is the right default; the important part is that a wrong guess must be
cheap for the user to correct, and that the correction must actually change what happens
downstream.

## Who is harmed by each choice

### Asking every time

The cost falls on **everyone who wants to speak**, in proportion to how little they care about
speed. A speaker who knows the app is for isiZulu and English still has to answer a question
before every session, because the app cannot tell that the answer will be isiZulu.

This is a small cost on each individual, but it falls on the confident majority to insure against
a minority failure. It also trains the wrong reflex: every time the app asks a question it does not
need, it teaches users that the app does not know what it is doing.

The deeper harm is subtler. A system that always asks is a system whose language ID is never
exercised in production, so the confidence scores never get feedback from real conditions, and
the gate threshold stays a guess forever.

### Asking only when unsure

The cost falls on **the speakers the model is least sure about**, and those speakers are not a
random sample. They are the people whose speech sits furthest from the model's training data:
older speakers, speakers with an accent the corpus does not contain, speakers of isiZulu dialects
other than the recorded ones, and people who code-switch.

So the gate concentrates the failure on exactly the people the project is trying to serve. The
risk is not hypothetical here: the model's own errors are Nguni confusions, and the people whose
speech is least represented are the ones whose isiZulu is most likely to be called isiXhosa or
isiNdebele.

### What neither choice fixes

Both options assume the question is *which language is this*. The measurement says the model is
far better at *which family is this*: 7 of 8 clips landed in the Nguni family even though only 1
was named isiZulu correctly. The useful signal is the family; the specific language is where the
model is unreliable.

A gate at 0.60 with a free-text override also asks the user to do the model's job in exactly the
cases the model was built for. Asking "isiZulu or isiXhosa?" - a bounded choice inside a family
the app already knows - is a far better question than asking someone to identify a language from
a list of twelve.

---

## The design this implies

1. **Route by family, confirm by language.** Use the family's recogniser and translator, and use
   the specific-language decision only where the pipeline actually differs.
2. **Gate on confidence, but treat a wrong guess as recoverable rather than silent.** A wrong
   language sends speech to the wrong recogniser and the wrong translation direction, and the user
   never sees the mistake: the system produces a confident wrong answer. That is the real harm,
   and it is not fixed by asking more questions - it is fixed by making the correction visible and
   cheap.
3. **Make the override one tap and remember it for the session.** A confirmed language should
   stick. A speaker who corrects the app once should not be asked again for the rest of the
   session.
4. **Never let the gate fail closed.** If the model is unsure and the user does not answer, fall
   back to the family default rather than refusing to translate. Refusing is a worse outcome than
   translating with the wrong accent, and the speaker can always tell the result sounds wrong.
5. **Show what was heard.** A user who sees the transcript can catch a language error, a
   recognition error and a translation error in one glance. This is the cheapest quality control
   in the whole system and it costs the user nothing.

---

## What the research literature says about this exact problem

The choice is not only a design preference; it has an evidence base, and the evidence points the
same way.

**Nguni confusion is a documented, repeated failure, not a quirk of one model.** A qualitative
study of the South African Language Identifier on YouTube comments found the same pattern this
repository measured: the tool is proficient at identifying Nguni languages but struggles to
differentiate within the group, and the authors conclude that manual checks are necessary whenever
other Nguni languages might be present. Separately, a human-in-the-loop evaluation of a generative
model translating South African medicine leaflets found isiXhosa critical-error rates *rose* by a
factor of 10.34 between two rounds, and the authors attribute it directly to the model failing to
reliably distinguish isiXhosa from closely related Nguni languages during translation.

**A confidence gate is the standard pattern in the field.** GlotLID, the low-resource language
identifier covering 1,665 languages, treats the confidence threshold as its central decision rule:
below the threshold the input is labelled "undetermined" rather than forced into a known class. Its
published thresholds are 0.3, 0.5 and 0.7. The camp's 0.60 sits inside that range and is a
defensible choice.

**Deployment guidance for African languages says the same thing.** Practical guidance for African
language deployment recommends a confidence threshold below which the system falls back to a
smaller, safer response rather than confidently answering in the wrong language, and explicitly
warns against hard-locking the language after the user picks one.

**One finding cuts against a simple answer.** Research on code-switched speech in isiZulu, isiXhosa,
Sesotho and Setswana found that *adding language identification information did not improve ASR
performance* on their code-switched data. That does not argue for dropping the gate - it argues
for measuring the gate on the data that actually matters, in this week's case the participants'
own recordings, rather than assuming a threshold transfers.

Sources: [SA-LID on YouTube comments (RAIL 2024)](https://aclanthology.org/2024.rail-1.6/), [GlotLID (EMNLP 2023 Findings)](https://aclanthology.org/2023.findings-emnlp.410.pdf), [Multilingual SSL representations for code-switched African speech](https://arxiv.org/html/2311.15077), [Human-in-the-loop evaluation of generative AI for South African health leaflets](https://link.springer.com/article/10.1007/s44163-026-01098-2), [Deployment guidance for African language applications](https://afriplaybook.waraka.org/deployment/multilingual-switching).

---

## The honest conclusion

The 0.60 threshold is a placeholder, not a solution. It comes from one reference run of eight
FLEURS sentences read aloud by a small number of speakers in a quiet recording environment, and
this repository reproduces that run exactly (1 of 8 named isiZulu, 7 of 8 in the Nguni family, 2
clips below the gate).

Eight clips read aloud by strangers is not the population the app will meet. The real gate
threshold has to be measured on the voices that will actually use it, which is what Day 2's
recordings are for. The camp's own dataset is the right instrument: the fix for a language-ID
model that is weak on South African voices is more South African voices.

The conference answer is therefore two sentences: **ask only when unsure, and make the override
cheap, because asking every time taxes everyone to insure against the failure of a model that is
weakest on the speakers it is meant to serve.** The longer answer is that the real problem is not
the threshold but the training data, and this week's recording session is the first step at it.
