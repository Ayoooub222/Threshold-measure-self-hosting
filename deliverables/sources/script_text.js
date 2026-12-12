// Spoken text, one entry per slide. Shared by the deck (speaker notes) and the Word script.
// speaker: "A" = Ayoub, "M" = Mossab. dir = stage direction (French), not read aloud.
module.exports = [
  { n: 1, title: "Title", speaker: "A", time: "0:20",
    text: "Hello, I'm Ayoub, and this is Mossab. Our mini-project is about AI in the cloud, seen from two angles: cost and security. The question is simple: should a company run an AI model on its own GPU, or pay an API every time it uses one?" },
  { n: 2, title: "Pay per request or per hour?", speaker: "A", time: "0:45",
    dir: "Montrer la ligne plate (API), puis la courbe orange qui descend, puis le point de croisement.",
    text: "In cloud terms, there are two ways to buy AI. The first is an API: a provider like Google runs the model, and we pay for each request, a bit like SaaS. The price per request never changes. The second is self-hosting: we rent a GPU server by the hour, that's IaaS, or we use our own machine. The server costs the same whether it works or waits. So the more we use it, the cheaper each request gets, and at some point it crosses the API price. That point is the break-even. We measured where it is, and what each choice means for the data." },
  { n: 3, title: "Inference in one minute", speaker: "A", time: "1:10",
    dir: "Suivre le schéma de gauche à droite, puis montrer l'encadré « batching ».",
    text: "Before the results, a little background on AI. A model is a big file of numbers called parameters, learned during training. Training is done once, by the model's authors. What we pay for is inference: running the trained model on new inputs. Our vision model has 2 billion parameters. In a 16-bit format, that's about 4 gigabytes, and it must sit in GPU memory. A large language model, an LLM, reads its input as tokens, small pieces of words, and writes its answer one token at a time. For each new token, the GPU reads all 4 gigabytes of weights again. So the speed is mostly limited by memory bandwidth, not by computing power. That's why servers use batching: they process several requests together, so one read of the weights serves all of them. This is what vLLM, our serving engine, does: more requests per second, for a slightly longer wait per request." },
  { n: 4, title: "Three models, three kinds of AI", speaker: "A", time: "0:45",
    text: "We picked three open models, one per kind of task. For vision, Qwen3-VL 2B is a vision-language model: an image encoder turns the page into tokens, and a language model writes a JSON file with 92 fields. For audio, Whisper large-v3-turbo is not a chat model, but it works the same way: an encoder listens to 30-second windows of sound, and a decoder writes the text. And Qwen-Image is a diffusion model: it starts from random noise and cleans it in 8 steps until it becomes a picture." },
  { n: 5, title: "Same job, same quality, then compare prices", speaker: "A", time: "0:50",
    dir: "Insister sur la ligne « Image » et les deux raisons à droite.",
    text: "To compare, we need two things for each task: an API that does the same job, and a number that tells us if the quality is the same. For audio, Groq serves exactly the same Whisper model, and quality is the word error rate. For vision, Gemini Flash-Lite does the same extraction, and quality is the share of fields that exactly match the truth. For images, we stopped at speed, for two reasons. First, finding an API with a comparable model was not easy. Second, there is no objective score for an image: two different pictures can both be good. Without equal quality, comparing prices means nothing." },
  { n: 6, title: "Free GPUs as proxies", speaker: "A", time: "0:45",
    text: "Our budget was zero, so we never launched an AWS instance. We measured on two free GPUs and applied public AWS prices. Our laptop's RTX 3070 has the same architecture as the A10G in AWS g5 instances. The free Tesla T4 on Kaggle is exactly the GPU of g4dn instances. These are stand-ins, not the real instances. Two changes since our introduction: we chose AWS over Azure, because its prices are public and its GPUs match ours, and we replaced Qwen3-ASR by Whisper, so that the API runs the very same model." },
  { n: 7, title: "Section: how we measured", speaker: "A", time: "0:03",
    text: "Let's see how we measured." },
  { n: 8, title: "Serve, measure, price", speaker: "A", time: "0:40",
    dir: "Suivre le schéma de haut en bas.",
    text: "The models run in containers, behind an HTTP API, one model at a time on the GPU. We started with Docker Compose, then moved to Kubernetes with k3s and a Helm chart, kept in sync with Git by Argo CD. Small Python programs and the k6 tool send the requests. Every run writes one JSON record: latency, throughput, GPU power and quality. We keep failed runs, drop the warm-up, and repeat each condition at least three times. The AWS part is written in Terraform and checked in CI, but never applied." },
  { n: 9, title: "Load testing with k6", speaker: "A", time: "0:45",
    dir: "Montrer d'abord le modèle fermé (gauche), puis le modèle ouvert (droite).",
    text: "To know what a server can really sell, we need a load test. We used k6, an open-source load-testing tool. There are two ways to send load. In a closed model, a fixed number of virtual users wait for each answer before sending the next request. When the server slows down, the load drops by itself, and that hides the problem. Real users don't wait for each other. So we used an open model: k6 sends requests at a constant rate, say 2 per second, whatever happens. We raise the rate step by step, one or two minutes per step, three runs each." },
  { n: 10, title: "Why the p95, not the mean", speaker: "A", time: "1:00",
    dir: "Montrer la 3e paire de barres : moyenne sous la ligne, p95 au-dessus.",
    text: "For each step we measure latency, the time to get an answer. The mean is tempting, but it hides the slow requests. The p95 is the time under which 95 percent of the requests finish: only one in twenty is slower. Here is a real case from our audio test, at 2.5 requests per second. In the third run, the mean is 4.8 seconds, just under our 5-second target. But the p95 is 7.8 seconds: one user in twenty waits much longer. The p95 has limits too. It ignores the worst 5 percent, and it needs many samples: with only 12 pages per vision step, the p95 is almost the maximum. And percentiles can't be averaged, so we require every run to pass. The mean stays useful to plan capacity, not to judge what users feel." },
  { n: 11, title: "Throughput at a latency target", speaker: "A", time: "0:40",
    dir: "Montrer la barre orange à 2.0, puis les barres au-dessus de la ligne.",
    text: "Now we can define what a server can sell: the highest rate where all three runs keep the p95 under the target, which we call the SLO, with no error. For audio on the laptop, that's 2 requests per second: even the worst of the three runs has a p95 of only 1.5 seconds. At 2.5, two runs out of three fail, and at 3, the p95 jumps to 13 to 16 seconds. The GPU can only handle about 2.4 requests per second, so above that, the queue grows without end. For vision, we keep 0.1 page per second, for a 30-second target." },
  { n: 12, title: "Cost of one self-hosted request", speaker: "M", time: "0:50",
    text: "Thanks Ayoub. Now we turn these measurements into euros. The cost of one self-hosted request is the hourly cost H, divided by the requests served per hour, R times u, plus a small cost per request, v. H is the AWS price plus storage; for the laptop, 1,400 euros spread over three years, plus its idle power. R is the sustained rate we just measured. u is the utilization: the share of paid hours where the server is really busy. Careful, this is not the GPU usage shown by nvidia-smi. And v is electricity or network egress. An API has no H: its price is the whole cost." },
  { n: 13, title: "Section: results", speaker: "M", time: "0:03",
    text: "Here are the results." },
  { n: 14, title: "Transcription: worth self-hosting", speaker: "M", time: "0:45",
    dir: "Montrer la barre orange (19 %).",
    text: "First, transcription. Groq charges 0.66 euros per thousand clips. OpenAI is much more expensive: 3 and 6 euros. The chart shows the utilization above which each server becomes cheaper than Groq. A g4dn on-demand wins above 19 percent, which is about 620,000 transcriptions a month. On spot, 6 percent is enough: spot instances use spare AWS capacity, about three times cheaper, but AWS can take them back. Our laptop wins almost immediately, but it's one machine with no backup. For transcription, self-hosting pays off." },
  { n: 15, title: "Extraction: the API wins", speaker: "M", time: "0:45",
    dir: "Montrer les deux lignes (Gemini et batch), puis la barre du T4 on-demand.",
    text: "For extraction, it's the opposite. Gemini Flash-Lite costs 2.71 euros per thousand pages, and half that in batch mode. The chart shows our cost with the GPU busy all the time. On-demand instances are above the Gemini line, so they never win. Spot instances win only above 36 percent utilization for the g5, and 54 percent for the g4dn. And look at the T4: it is half the price of the A10G, but under load it serves only a third of the pages, so each page costs 1.5 times more. A cheap GPU is not always cheap." },
  { n: 16, title: "Utilization matters more than the GPU", speaker: "M", time: "0:40",
    text: "The main lesson: utilization matters more than the GPU. An idle server costs the same as a busy one. For the g4dn on audio, it's 13 cents per thousand clips at full load, but 1.26 euros at 10 percent: ten times more. The break-even volume per month is simply H times 730 hours, divided by the API price minus v. The speed of the GPU is not in this formula. A faster GPU doesn't pay off sooner; it just serves more before it's full." },
  { n: 17, title: "Quality", speaker: "M", time: "0:45",
    text: "Price only makes sense at equal quality. For audio, our Whisper makes 5 errors in 148 words, Groq makes 4. The extra error is one word repeated where two 30-second windows meet: it comes from how the audio is cut, not from the model. For vision, our 2B model gets 96.7 percent of the fields right; it misreads a city, a company number and one value. Gemini gets them all, and answers about four times faster. Last check: the T4 can't use the bf16 number format, so it runs in fp16, and the results are identical." },
  { n: 18, title: "A projection to other sizes", speaker: "M", time: "0:45",
    dir: "Montrer le point mesuré (2B), puis le carré orange où la ligne croise Gemini.",
    text: "We measured one model size per task, so we added a simple projection. Remember: the GPU reads every weight for each token. So a model twice as large needs about twice the GPU time, while the API price stays the same. The orange line is our vision cost on a g5 spot, starting from the measured 2B model. It crosses Gemini at about 5.5 billion parameters. For transcription against Groq, the limit is about 14 billion. If the GPU is busy only a quarter of the time, divide these sizes by four. This is a projection, not a measurement." },
  { n: 19, title: "Section: security and privacy", speaker: "M", time: "0:04",
    text: "The second half of our question: security and privacy." },
  { n: 20, title: "Where the data goes", speaker: "M", time: "0:40",
    text: "With an API, every page and every audio clip leaves our network for Google or Groq. We then depend on their terms: how long they keep the data, where, and whether they train on it. Gemini's free tier, which we used, allows it. That matters: a real repair quote holds a name, an address and a licence plate, all personal data under GDPR. Self-hosted, the data stays on our machine, or in the AWS region we choose. In the project, we only used a fictitious quote and a public audio clip." },
  { n: 21, title: "Security becomes our job", speaker: "M", time: "0:50",
    dir: "Colonne de gauche puis colonne de droite, sans lire chaque ligne.",
    text: "Self-hosting moves the security work to us. It's the cloud's shared-responsibility model: with an API, the provider patches and protects the server; with a rented VM, we do. Our Terraform follows simple rules: no open inbound port, access through AWS Session Manager instead of SSH, a minimal role that cannot delete anything, an encrypted disk and bucket, and budget alerts. But some parts are still weak: the model servers have no API key and no TLS, and Docker publishes their ports on every network interface. For real use we would add a key, a TLS proxy, and keep the ports local. None of this is in our costs." },
  { n: 22, title: "What we recommend", speaker: "M", time: "0:40",
    text: "To conclude. Self-host when the volume is steady and the model is a commodity, like transcription: same model, same quality, and a spot T4 pays off from 6 percent utilization. Use an API when quality or speed matter more than the unit price, like extraction with a small model. Prefer spot for anything that can restart: about three times cheaper, and a restart takes one to two minutes. And if data must never leave the company, self-hosting is the only option, but then security is our job." },
  { n: 23, title: "Limits of our study", speaker: "M", time: "0:30",
    text: "Our study has limits. We measured stand-in GPUs, not real AWS instances. We used one input per task, a clean recording and a generated page, so real data would do worse. Three runs per condition is a small sample, and the laptop heats up under load. Prices move, too. Finally, labor and redundancy are not counted: they would make self-hosting more expensive." },
  { n: 24, title: "Thank you", speaker: "M", time: "0:10",
    text: "Thank you for watching. The code, the measurements and the report are on our GitHub repository." },
];

// Times are derived from the text: about 130 words per minute, rounded to 5 s.
const WPM = 130;
for (const s of module.exports) {
  const words = s.text.split(/\s+/).length;
  let sec = Math.round((words / WPM) * 60 / 5) * 5;
  if (words < 12) sec = Math.max(3, Math.round(words / WPM * 60));
  s.words = words; s.sec = sec;
  s.time = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
