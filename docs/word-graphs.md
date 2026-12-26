# My Dutch word list as Mermaid graphs

636 words from Het Groene Boek: one small graph per group of meaning, each word with its example sentence. Edges: `<-->` opposite, `-.-` same root, `<-.->` easy to mix up, `---` similar. Grey dashed boxes are linked words from another group.

## Easy to confuse (49 words)

### weten – wist  /  kennen – gekend

```mermaid
flowchart LR
    w268["<b>weten – wist</b><br/>to know (a fact) – knew<br/><i>Ik wist het niet.</i><br/><small>weten – wist – heeft geweten; ik weet = I know. For people: kennen</small>"]:::verb
    w269["<b>kennen – gekend</b><br/>to know (a person, a place)<br/><i>Ik ken hem al tien jaar.</i><br/><small>kennen – kende – heeft gekend; facts: weten</small>"]:::verb
    w268 <-.->|"fact vs person/place"| w269
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### omdat  /  doordat

```mermaid
flowchart LR
    w531["<b>omdat</b><br/>because (reason)<br/><i>Ik blijf thuis omdat ik ziek ben.</i><br/><small>omdat = reason; doordat = cause</small>"]:::link
    w530["<b>doordat</b><br/>because (cause)<br/><i>Doordat het regende, kwam ik te laat.</i><br/><small>gives a cause, not a personal reason (that is omdat); verb goes to the end</small>"]:::link
    w531 <-.->|"reason vs cause"| w530
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### toen  /  als

```mermaid
flowchart LR
    w538["<b>toen</b><br/>when (one time in the past); then<br/><i>Toen ik klein was, woonde ik in een dorp.</i><br/><small>toen = when, for one moment in the past. als = when/if (now, future, or repeated). toen alone = then, at that time</small>"]:::link
    w535["<b>als</b><br/>if; when; as<br/><i>Als het regent, blijf ik thuis.</i><br/><small>als = if / when; also: als docent = as a teacher; groter als = wrong, use groter dan</small>"]:::link
    w538 <-.->|"one past moment vs if/when"| w535
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### tijdens  /  gedurende

```mermaid
flowchart LR
    w401["<b>tijdens</b><br/>during<br/><i>Tijdens de les mag je niet bellen.</i><br/><small>less formal than gedurende</small>"]:::link
    w400["<b>gedurende</b><br/>during<br/><i>Gedurende de les is het stil.</i><br/><small>more formal than tijdens</small>"]:::link
    w401 <-.->|"same meaning; gedurende = formal"| w400
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### beslissen  /  besluiten

```mermaid
flowchart LR
    w182["<b>beslissen</b><br/>to decide<br/><i>De raad beslist over het plan.</i><br/><small>beslissen over = decide on; beslist = decides / definitely; de beslissing = decision</small>"]:::verb
    w273["<b>besluiten</b><br/>to decide<br/><i>Ik heb besloten om te verhuizen.</i><br/><small>besluiten – besloot – heeft besloten; het besluit = decision. Same meaning as beslissen</small>"]:::verb
    w182 <-.->|"both 'decide'; besluiten = after thinking"| w273
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### zich herinneren  /  herinneren aan

```mermaid
flowchart LR
    w278["<b>zich herinneren</b><br/>to remember<br/><i>Ik herinner me die dag nog goed.</i><br/><small>reflexive: ik herinner me, hij herinnert zich. herinneren aan = to remind of</small>"]:::verb
    w246["<b>herinneren aan</b><br/>to remind of<br/><i>Deze foto herinnert mij aan mijn vader.</i><br/><small>herinneren daaraan = remind(ed) of that</small>"]:::verb
    w278 <-.->|"remember vs remind of"| w246
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### zich herinneren  /  onthouden

```mermaid
flowchart LR
    w278["<b>zich herinneren</b><br/>to remember<br/><i>Ik herinner me die dag nog goed.</i><br/><small>reflexive: ik herinner me, hij herinnert zich. herinneren aan = to remind of</small>"]:::verb
    w265["<b>onthouden</b><br/>to remember (keep in memory)<br/><i>Ik kan geen namen onthouden.</i><br/><small>onthouden – onthield – heeft onthouden; herinneren = recall something from the past</small>"]:::verb
    w278 <-.->|"remember vs keep in memory"| w265
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### beseffen  /  merken

```mermaid
flowchart LR
    w262["<b>beseffen</b><br/>to realize<br/><i>Ik besefte niet dat het zo laat was.</i><br/><small>beseffen – besefte – heeft beseft; het besef = awareness</small>"]:::verb
    w263["<b>merken</b><br/>to notice<br/><i>Heb je gemerkt dat hij weg is?</i><br/><small>merken – merkte – heeft gemerkt</small>"]:::verb
    w262 <-.->|"realize vs notice"| w263
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### realiseren  /  beseffen

```mermaid
flowchart LR
    w183["<b>realiseren</b><br/>to achieve, make happen; (zich) to realize<br/><i>De gemeente wil 500 nieuwe woningen realiseren.</i><br/><small>realiseren = achieve (a plan); zich realiseren = become aware (= beseffen)</small>"]:::verb
    w262["<b>beseffen</b><br/>to realize<br/><i>Ik besefte niet dat het zo laat was.</i><br/><small>beseffen – besefte – heeft beseft; het besef = awareness</small>"]:::verb
    w183 <-.->|"zich realiseren = beseffen"| w262
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### uitgeven – uitgegeven  /  besteden aan

```mermaid
flowchart LR
    w45["<b>uitgeven – uitgegeven</b><br/>to spend (money)<br/><i>Ik heb veel geld uitgegeven.</i><br/><small>separable: geeft ... uit; uitgeven – gaf uit – heeft uitgegeven</small>"]:::verb
    w40["<b>besteden aan</b><br/>to spend (time, money) on<br/><i>Ik besteed veel tijd aan mijn hobby.</i><br/><small>for money also: uitgeven</small>"]:::verb
    w45 <-.->|"spend money vs spend on"| w40
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### slagen (voor)  /  halen – gehaald

```mermaid
flowchart LR
    w67["<b>slagen (voor)</b><br/>to pass (an exam); to succeed<br/><i>Ik ben geslaagd voor mijn examen!</i><br/><small>is geslaagd; opposite: zakken voor = to fail</small>"]:::verb
    w59["<b>halen – gehaald</b><br/>to get; to pass (an exam)<br/><i>Ik heb mijn examen gehaald.</i><br/><small>een examen halen = to pass an exam; zijn rijbewijs gehaald = got his licence</small>"]:::verb
    w67 <-.->|"pass (slagen voor) vs pass (halen)"| w59
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### slagen (voor)  /  zakken (voor)

```mermaid
flowchart LR
    w67["<b>slagen (voor)</b><br/>to pass (an exam); to succeed<br/><i>Ik ben geslaagd voor mijn examen!</i><br/><small>is geslaagd; opposite: zakken voor = to fail</small>"]:::verb
    w68["<b>zakken (voor)</b><br/>to fail (an exam); to drop, sink<br/><i>Hij is gezakt voor zijn rijexamen.</i><br/><small>is gezakt; De temperatuur zakt = drops. Opposite: slagen</small>"]:::verb
    w67 <-.->|"pass vs fail"| w68
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### vertrekken – vertrok  /  verlaten

```mermaid
flowchart LR
    w105["<b>vertrekken – vertrok</b><br/>to leave, depart – left<br/><i>De trein vertrok om acht uur.</i><br/><small>vertrekken – vertrok – is vertrokken; het vertrek = departure</small>"]:::verb
    w103["<b>verlaten</b><br/>to leave (a place, a person)<br/><i>Hij verlaat het huis om acht uur.</i><br/><small>verlaten – verliet – heeft verlaten; weggaan = to go away (no object)</small>"]:::verb
    w105 <-.->|"depart vs leave a place/person"| w103
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### druk – drukker  /  bezig

```mermaid
flowchart LR
    w481["<b>druk – drukker</b><br/>busy – busier<br/><i>Vandaag is het drukker dan gisteren.</i><br/><small>a busy person, place or day</small>"]:::adj
    w482["<b>bezig</b><br/>busy (doing something)<br/><i>Ik ben bezig met mijn huiswerk.</i><br/><small>bezig zijn met = to be busy with</small>"]:::adj
    w481 <-.->|"busy place vs busy doing"| w482
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### saai  /  vervelend

```mermaid
flowchart LR
    w348["<b>saai</b><br/>boring<br/><i>De film was saai.</i><br/><small>saaie before a de-word</small>"]:::adj
    w346["<b>vervelend</b><br/>annoying, boring<br/><i>Wat vervelend!</i><br/><small>zich vervelen = to be bored</small>"]:::adj
    w348 <-.->|"boring vs annoying"| w346
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### raar  /  vreemd

```mermaid
flowchart LR
    w336["<b>raar</b><br/>weird, odd<br/><i>Wat een rare man!</i><br/><small>rare before a noun</small>"]:::adj
    w335["<b>vreemd</b><br/>strange; foreign<br/><i>Dat is vreemd.</i><br/><small>een vreemde taal = a foreign language</small>"]:::adj
    w336 <-.->|"weird vs strange/foreign"| w335
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### blij  /  gelukkig

```mermaid
flowchart LR
    w347["<b>blij</b><br/>happy, glad<br/><i>Ik ben blij dat je er bent.</i><br/><small>blije before a de-word. blij = glad about something now; gelukkig = happy in life</small>"]:::adj
    w337["<b>gelukkig</b><br/>happy; luckily<br/><i>Gelukkig regent het niet.</i><br/><small>Ik ben gelukkig = I am happy; het geluk = luck, happiness</small>"]:::adj
    w347 <-.->|"glad vs happy/luckily"| w337
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### wou / wilde  /  willen – wilden

```mermaid
flowchart LR
    w429["<b>wou / wilde</b><br/>wanted (past of willen)<br/><i>Ik wou net bellen.</i><br/><small>wou = spoken, wilde = written; same meaning. Not the same as zou (would)!</small>"]:::verb
    w425["<b>willen – wilden</b><br/>to want – wanted<br/><i>We wilden naar het strand.</i><br/><small>willen – wilde(n) – heeft gewild</small>"]:::verb
    w429 <-.->|"wou = spoken wilde"| w425
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### de reden  /  de aanleiding

```mermaid
flowchart LR
    w467["<b>de reden</b><br/>reason<br/><i>Wat is de reden?</i><br/><small>om die reden = for that reason</small>"]:::noun
    w459["<b>de aanleiding</b><br/>reason, cause, occasion<br/><i>Wat was de aanleiding voor de ruzie?</i><br/><small>the trigger for something; naar aanleiding van = in response to</small>"]:::noun
    w467 <-.->|"reason vs occasion"| w459
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### de samenleving  /  de maatschappij

```mermaid
flowchart LR
    w214["<b>de samenleving</b><br/>society<br/><i>De samenleving verandert snel.</i><br/><small>samen + leven</small>"]:::noun
    w239["<b>de maatschappij</b><br/>society; company<br/><i>Hij wil iets doen voor de maatschappij.</i><br/><small>maatschappelijk = social; also: verzekeringsmaatschappij = insurance company</small>"]:::noun
    w214 <-.->|"society vs society/company"| w239
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### uitleggen  /  verklaren

```mermaid
flowchart LR
    w258["<b>uitleggen</b><br/>to explain<br/><i>De docent legt de grammatica uit.</i><br/><small>separable: legt ... uit; de uitleg = explanation</small>"]:::verb
    w264["<b>verklaren</b><br/>to explain; to declare<br/><i>Hoe verklaar je dat?</i><br/><small>de verklaring = explanation; uitleggen = explain (how something works)</small>"]:::verb
    w258 <-.->|"explain vs explain/declare"| w264
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### steeds  /  nog steeds

```mermaid
flowchart LR
    w393["<b>steeds</b><br/>increasingly; always, every time<br/><i>Het wordt steeds drukker.</i><br/><small>steeds + comparative = more and more; nog steeds = still</small>"]:::adv
    w361["<b>nog steeds</b><br/>still<br/><i>Hij woont nog steeds in Leiden.</i><br/><small>same as nog altijd</small>"]:::expr
    w393 <-.->|"increasingly vs still"| w361
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### inmiddels  /  ondertussen

```mermaid
flowchart LR
    w389["<b>inmiddels</b><br/>by now, in the meantime<br/><i>Hij woont inmiddels in Utrecht.</i>"]:::adv
    w381["<b>ondertussen</b><br/>in the meantime<br/><i>Ik kook, ondertussen leest hij.</i>"]:::adv
    w389 <-.->|"by now vs meanwhile"| w381
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### de afspraak  /  de vergadering

```mermaid
flowchart LR
    w84["<b>de afspraak</b><br/>appointment; agreement<br/><i>Ik heb een afspraak bij de tandarts.</i><br/><small>plural: afspraken; afspreken = to arrange, agree</small>"]:::noun
    w83["<b>de vergadering</b><br/>meeting<br/><i>Ik heb om tien uur een vergadering.</i><br/><small>a work meeting; vergaderen = to have a meeting</small>"]:::noun
    w84 <-.->|"appointment vs meeting"| w83
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### sommige  /  enkele

```mermaid
flowchart LR
    w486["<b>sommige</b><br/>some<br/><i>Sommige mensen houden van regen.</i><br/><small>with plural nouns; sommigen = some people</small>"]:::adj
    w495["<b>enkele</b><br/>a few, some<br/><i>Enkele mensen waren te laat.</i><br/><small>same as een paar; enkel = single, only</small>"]:::adj
    w486 <-.->|"some vs a few"| w495
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### hoeven  /  moeten – moest

```mermaid
flowchart LR
    w422["<b>hoeven</b><br/>to need to (only with niet / geen)<br/><i>Je hoeft niet te komen.</i><br/><small>always with te: niet hoeven te = don't have to. Positive: moeten</small>"]:::verb
    w427["<b>moeten – moest</b><br/>must, have to<br/><i>Ik moet morgen werken.</i><br/><small>moeten – moest – heeft gemoeten. Not have to = niet hoeven te (not: niet moeten)</small>"]:::verb
    w422 <-.->|"need not vs must"| w427
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Family & relationships (24 words)

### Love & marriage

```mermaid
flowchart TB
    w0["<b>ontmoeten</b><br/>to meet<br/><i>Ik heb haar op het werk ontmoet.</i>"]:::verb
    w1["<b>trouwen</b><br/>to marry, get married<br/><i>Zij trouwen volgend jaar.</i>"]:::verb
    w2["<b>scheiden – gescheiden</b><br/>to divorce; divorced<br/><i>Mijn ouders zijn gescheiden.</i>"]:::verb
    w4["<b>elkaar</b><br/>each other<br/><i>Wij kennen elkaar al lang.</i>"]:::expr
    w5["<b>op bezoek</b><br/>visiting<br/><i>Mijn ouders komen op bezoek.</i>"]:::expr
    w6["<b>de vriendin</b><br/>girlfriend; female friend<br/><i>Mijn vriendin woont in Utrecht.</i>"]:::noun
    w7["<b>de vriend</b><br/>boyfriend; friend<br/><i>Hij is een goede vriend.</i>"]:::noun
    w8["<b>het paar</b><br/>couple; pair<br/><i>Het paar trouwt in juni.</i>"]:::noun
    w9["<b>de getuige</b><br/>witness<br/><i>Er waren twee getuigen bij de bruiloft.</i>"]:::noun
    w20["<b>de man / de vrouw</b><br/>husband / wife<br/><i>Mijn vrouw werkt in Den Haag.</i>"]:::noun
    w0 ~~~ w8
    w4 ~~~ w9
    w5 ~~~ w20
    w1 <-->|opposite| w2
    w6 -.-|same root| w7
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Relatives

```mermaid
flowchart TB
    w11["<b>de oom</b><br/>uncle<br/><i>Mijn oom woont in Utrecht.</i>"]:::noun
    w12["<b>de tante</b><br/>aunt<br/><i>Mijn tante komt op bezoek.</i>"]:::noun
    w13["<b>de neef</b><br/>nephew; male cousin<br/><i>Mijn neef is tien jaar.</i>"]:::noun
    w14["<b>de nicht</b><br/>niece; female cousin<br/><i>Mijn nicht studeert in Leiden.</i>"]:::noun
    w15["<b>de opa / de oma</b><br/>grandpa / grandma<br/><i>Opa en oma komen eten.</i>"]:::noun
    w16["<b>het kleinkind</b><br/>grandchild<br/><i>Ze heeft vijf kleinkinderen.</i>"]:::noun
    w17["<b>de broer / de zus</b><br/>brother / sister<br/><i>Ik heb twee broers en een zus.</i>"]:::noun
    w18["<b>de ouders</b><br/>parents<br/><i>Mijn ouders zijn erg lief.</i>"]:::noun
    w19["<b>de schoonouders</b><br/>parents-in-law<br/><i>Ik ga naar mijn schoonouders.</i>"]:::noun
    w21["<b>het gezin</b><br/>family (parents + children at home)<br/><i>Ons gezin heeft vier personen.</i>"]:::noun
    w22["<b>de schoonfamilie</b><br/>in-laws<br/><i>Kerst vieren we bij mijn schoonfamilie.</i>"]:::noun
    w11 <-->|opposite| w12
    w13 <-->|opposite| w14
    w19 -.-|same root| w22
    w18 -.-|same root| w19
    w21 ---|similar| w18
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Raising children

```mermaid
flowchart TB
    w3["<b>oppassen – paste op</b><br/>to babysit; to be careful<br/><i>Oma paste op de kinderen.</i>"]:::verb
    w10["<b>de opvang</b><br/>childcare; (after-school) care<br/><i>Na school gaan de kinderen naar de opvang.</i>"]:::noun
    w23["<b>de opvoeding</b><br/>upbringing<br/><i>Ouders zijn verantwoordelijk voor de opvoeding.</i>"]:::noun
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Health & body (13 words)

### Being ill

```mermaid
flowchart TB
    w27["<b>last krijgen van</b><br/>to get problems with, start to suffer from<br/><i>Ik krijg last van mijn rug.</i>"]:::expr
    w28["<b>beterschap!</b><br/>get well soon!<br/><i>Je bent ziek? Beterschap!</i>"]:::expr
    w29["<b>het been</b><br/>leg<br/><i>Mijn benen doen pijn.</i>"]:::noun
    w30["<b>de arts</b><br/>doctor<br/><i>De arts onderzoekt mij.</i>"]:::noun
    w32["<b>de koorts</b><br/>fever<br/><i>Ik heb koorts.</i>"]:::noun
    w33["<b>de spanning</b><br/>stress, tension; excitement<br/><i>Ik heb last van spanning.</i>"]:::noun
    w35["<b>ernstig</b><br/>serious (bad)<br/><i>Het is niet ernstig.</i>"]:::adj
    w29 ~~~ w33
    w30 ~~~ w35
    w27 ---|similar| w28
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Life & death

```mermaid
flowchart TB
    w24["<b>sterven – stierven</b><br/>to die – died<br/><i>De oude kat stierf vorig jaar.</i>"]:::verb
    w34["<b>dood</b><br/>dead<br/><i>De plant is dood.</i>"]:::adj
    w36["<b>zwanger</b><br/>pregnant<br/><i>Ze is zes maanden zwanger.</i>"]:::adj
    w24 ---|similar| w34
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Exercise

```mermaid
flowchart TB
    w25["<b>bewegen</b><br/>to move; to exercise<br/><i>Je moet elke dag bewegen.</i>"]:::verb
    w31["<b>de beweging</b><br/>movement, exercise<br/><i>Beweging is gezond.</i>"]:::noun
    w25 -.-|same root| w31
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Insurance

```mermaid
flowchart TB
    w26["<b>een ziektekostenverzekering afsluiten</b><br/>to take out health insurance<br/><i>Ik sluit een ziektekostenverzekering af.</i>"]:::expr
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Money & shopping (22 words)

### Paying

```mermaid
flowchart TB
    w41["<b>betalen</b><br/>to pay<br/><i>Ik betaal met mijn pinpas.</i>"]:::verb
    w42["<b>overmaken – overgemaakt</b><br/>to transfer (money)<br/><i>Ik heb het geld overgemaakt.</i>"]:::verb
    w43["<b>pinnen</b><br/>to pay by debit card; to withdraw cash<br/><i>Kan ik hier pinnen?</i>"]:::verb
    w44["<b>opladen</b><br/>to charge; to top up<br/><i>Ik moet mijn telefoon opladen.</i>"]:::verb
    w50["<b>op zijn</b><br/>to be used up, finished<br/><i>Het geld is op. De melk is op.</i>"]:::expr
    w51["<b>contant geld</b><br/>cash<br/><i>Kan ik contant betalen?</i>"]:::expr
    w41 ~~~ w50
    w43 ---|similar| w51
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### In the shop

```mermaid
flowchart TB
    w37["<b>kopen</b><br/>to buy<br/><i>Ik koop brood.</i>"]:::verb
    w38["<b>verkopen – verkocht</b><br/>to sell – sold<br/><i>Hij heeft zijn auto verkocht.</i>"]:::verb
    w46["<b>ontvangen</b><br/>to receive<br/><i>Ik heb je e-mail ontvangen.</i>"]:::verb
    w47["<b>passen</b><br/>to try on; to fit<br/><i>Mag ik deze broek passen?</i>"]:::verb
    w48["<b>leveren</b><br/>to supply, deliver<br/><i>Dit bedrijf levert groente aan restaurants.</i>"]:::verb
    w49["<b>Zegt u het maar.</b><br/>Go ahead. / What can I get you?<br/><i>Goedemiddag, zegt u het maar.</i>"]:::expr
    w54["<b>het pak</b><br/>carton, package; suit<br/><i>Ik koop een pak melk.</i>"]:::noun
    w55["<b>het merk</b><br/>brand, make<br/><i>Welk merk is je telefoon?</i>"]:::noun
    w46 ~~~ w49
    w47 ~~~ w54
    w48 ~~~ w55
    w37 <-->|opposite| w38
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Earning & spending

```mermaid
flowchart TB
    w39["<b>verdienen</b><br/>to earn; to deserve<br/><i>Hij verdient goed.</i>"]:::verb
    w40["<b>besteden aan</b><br/>to spend (time, money) on<br/><i>Ik besteed veel tijd aan mijn hobby.</i>"]:::verb
    w45["<b>uitgeven – uitgegeven</b><br/>to spend (money)<br/><i>Ik heb veel geld uitgegeven.</i>"]:::verb
    w53["<b>het bedrag</b><br/>amount (of money)<br/><i>Het bedrag is 50 euro.</i>"]:::noun
    w40 <-.->|mix-up!| w45
    w39 <-->|opposite| w45
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Rich & poor

```mermaid
flowchart TB
    w56["<b>rijk – rijker</b><br/>rich – richer<br/><i>Hij is rijker dan zijn broer.</i>"]:::adj
    w57["<b>gratis</b><br/>free (no cost)<br/><i>De koffie is gratis.</i>"]:::adj
    w58["<b>arm</b><br/>poor<br/><i>Het is een arm land.</i>"]:::adj
    w56 <-->|opposite| w58
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Insurance

```mermaid
flowchart TB
    w52["<b>de verzekering</b><br/>insurance<br/><i>Mijn verzekering betaalt de dokter.</i>"]:::noun
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Work & school (41 words)

### Exams & grades

```mermaid
flowchart TB
    w59["<b>halen – gehaald</b><br/>to get; to pass (an exam)<br/><i>Ik heb mijn examen gehaald.</i>"]:::verb
    w60["<b>rekenen</b><br/>to calculate, do math<br/><i>Kinderen leren tellen en rekenen.</i>"]:::verb
    w61["<b>delen door</b><br/>to divide by<br/><i>Tien gedeeld door twee is vijf.</i>"]:::verb
    w67["<b>slagen (voor)</b><br/>to pass (an exam); to succeed<br/><i>Ik ben geslaagd voor mijn examen!</i>"]:::verb
    w68["<b>zakken (voor)</b><br/>to fail (an exam); to drop, sink<br/><i>Hij is gezakt voor zijn rijexamen.</i>"]:::verb
    w73["<b>uit je hoofd</b><br/>by heart, from memory<br/><i>Ik ken het gedicht uit mijn hoofd.</i>"]:::expr
    w80["<b>het cijfer</b><br/>digit, number; grade (at school)<br/><i>Ik heb een goed cijfer gehaald.</i>"]:::noun
    w60 ~~~ w80
    w67 <-->|opposite| w68
    w59 ---|similar| w67
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### In class

```mermaid
flowchart TB
    w62["<b>inschrijven</b><br/>to register, sign up<br/><i>Ik schrijf me in voor de cursus.</i>"]:::verb
    w63["<b>inloggen</b><br/>to log in<br/><i>Log in met je wachtwoord.</i>"]:::verb
    w64["<b>verbeteren</b><br/>to improve; to correct<br/><i>Ik wil mijn Nederlands verbeteren.</i>"]:::verb
    w81["<b>het hoofdstuk</b><br/>chapter<br/><i>Lees hoofdstuk drie.</i>"]:::noun
    w82["<b>het onderwerp</b><br/>topic, subject<br/><i>Wat is het onderwerp van de tekst?</i>"]:::noun
    w87["<b>de leerling</b><br/>pupil, student (at school)<br/><i>De klas heeft 25 leerlingen.</i>"]:::noun
    w88["<b>de juf</b><br/>(female) teacher<br/><i>De juf leest een verhaal voor.</i>"]:::noun
    w92["<b>de cursist</b><br/>course participant, student<br/><i>De cursisten oefenen in groepjes.</i>"]:::noun
    w93["<b>de opdracht</b><br/>assignment, task<br/><i>Maak opdracht 3 voor morgen.</i>"]:::noun
    w99["<b>hardop</b><br/>aloud, out loud<br/><i>Lees de tekst hardop.</i>"]:::adv
    w62 ~~~ w81
    w63 ~~~ w82
    w64 ~~~ w88
    w81 ~~~ w93
    w82 ~~~ w99
    w87 ---|similar| w92
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Jobs

```mermaid
flowchart TB
    w69["<b>op het gebied van</b><br/>in the field of<br/><i>Hij is expert op het gebied van computers.</i>"]:::expr
    w70["<b>in deeltijd werken</b><br/>to work part-time<br/><i>Zij werkt in deeltijd.</i>"]:::expr
    w71["<b>ontslagen worden</b><br/>to be laid off, fired<br/><i>Hij is ontslagen.</i>"]:::expr
    w72["<b>voor bepaalde tijd</b><br/>for a fixed period (fixed-term)<br/><i>Ik heb een contract voor bepaalde tijd.</i>"]:::expr
    w76["<b>het beroep</b><br/>profession, occupation<br/><i>Wat is je beroep?</i>"]:::noun
    w77["<b>de ervaring</b><br/>experience<br/><i>Ik heb veel ervaring.</i>"]:::noun
    w78["<b>de stage</b><br/>internship<br/><i>Ik loop stage bij een bedrijf.</i>"]:::noun
    w79["<b>het loon</b><br/>wage, pay<br/><i>Mijn loon is laag.</i>"]:::noun
    w95["<b>werkloos</b><br/>unemployed<br/><i>Hij is al een jaar werkloos.</i>"]:::adj
    w96["<b>gevestigd</b><br/>located, based<br/><i>Het bedrijf is gevestigd in Den Haag.</i>"]:::adj
    w69 ~~~ w76
    w70 ~~~ w77
    w72 ~~~ w78
    w76 ~~~ w79
    w77 ~~~ w96
    w71 ---|similar| w95
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Office & meetings

```mermaid
flowchart TB
    w65["<b>uitvoeren</b><br/>to carry out, perform<br/><i>De cursisten voeren de opdrachten uit.</i>"]:::verb
    w66["<b>opzetten</b><br/>to set up, start<br/><i>Ze heeft een eigen bedrijf opgezet.</i>"]:::verb
    w74["<b>moeite hebben met</b><br/>to have difficulty with<br/><i>Ik heb moeite met de uitspraak.</i>"]:::expr
    w75["<b>de mogelijkheid</b><br/>possibility, opportunity<br/><i>Er zijn veel mogelijkheden.</i>"]:::noun
    w83["<b>de vergadering</b><br/>meeting<br/><i>Ik heb om tien uur een vergadering.</i>"]:::noun
    w84["<b>de afspraak</b><br/>appointment; agreement<br/><i>Ik heb een afspraak bij de tandarts.</i>"]:::noun
    w85["<b>het overleg</b><br/>consultation, discussion<br/><i>Na overleg met de dokter neem ik rust.</i>"]:::noun
    w86["<b>het rooster</b><br/>schedule, timetable<br/><i>Het nieuwe rooster hangt op de deur.</i>"]:::noun
    w89["<b>de druk</b><br/>pressure<br/><i>Ik voel veel druk op mijn werk.</i>"]:::noun
    w90["<b>de afdeling</b><br/>department<br/><i>Ik werk op de afdeling financiën.</i>"]:::noun
    w91["<b>de voorzitter</b><br/>chair, chairperson<br/><i>De voorzitter opent de vergadering.</i>"]:::noun
    w94["<b>het bureau</b><br/>desk; office<br/><i>Mijn laptop staat op mijn bureau.</i>"]:::noun
    w97["<b>aanwezig</b><br/>present (here)<br/><i>Iedereen is aanwezig.</i>"]:::adj
    w98["<b>verantwoordelijk (voor)</b><br/>responsible (for)<br/><i>Ik ben verantwoordelijk voor dit project.</i>"]:::adj
    w65 ~~~ w75
    w66 ~~~ w86
    w74 ~~~ w89
    w75 ~~~ w90
    w86 ~~~ w91
    w89 ~~~ w94
    w90 ~~~ w97
    w91 ~~~ w98
    w83 ---|similar| w85
    w84 <-.->|mix-up!| w83
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Travel & transport (27 words)

### Moving & going

```mermaid
flowchart TB
    w100["<b>aankomen – aangekomen</b><br/>to arrive – arrived<br/><i>De trein is om tien uur aangekomen.</i>"]:::verb
    w101["<b>vastzitten</b><br/>to be stuck<br/><i>Ik zit vast in het verkeer.</i>"]:::verb
    w102["<b>rijden – reed</b><br/>to drive – drove<br/><i>Hij reed te hard.</i>"]:::verb
    w103["<b>verlaten</b><br/>to leave (a place, a person)<br/><i>Hij verlaat het huis om acht uur.</i>"]:::verb
    w104["<b>vliegen</b><br/>to fly<br/><i>We vliegen naar Spanje.</i>"]:::verb
    w105["<b>vertrekken – vertrok</b><br/>to leave, depart – left<br/><i>De trein vertrok om acht uur.</i>"]:::verb
    w106["<b>reizen – reisde</b><br/>to travel – travelled<br/><i>Vorig jaar reisde ik door Italië.</i>"]:::verb
    w107["<b>bezoeken – bezochten</b><br/>to visit – visited<br/><i>We bezochten een museum.</i>"]:::verb
    w108["<b>oversteken</b><br/>to cross (the street)<br/><i>Steek hier over bij het zebrapad.</i>"]:::verb
    w109["<b>meelopen (met)</b><br/>to walk along (with)<br/><i>Ik loop even met je mee.</i>"]:::verb
    w110["<b>meegaan</b><br/>to come along, go with<br/><i>Ga je mee naar de markt?</i>"]:::verb
    w101 ~~~ w107
    w102 ~~~ w108
    w100 <-->|opposite| w105
    w103 <-.->|mix-up!| w105
    w121["<b>het vliegtuig</b><br/>airplane<br/><small>see: Places</small>"]:::ghost
    w104 -.-|same root| w121
    w109 -.-|same root| w110
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Directions

```mermaid
flowchart TB
    w111["<b>links / rechts / rechtdoor</b><br/>(on the) left / right / straight on<br/><i>Het station is links.</i>"]:::expr
    w112["<b>linksaf / rechtsaf</b><br/>turn left / turn right<br/><i>Ga bij de kerk rechtsaf.</i>"]:::expr
    w113["<b>aan de linkerkant / rechterkant</b><br/>on the left side / right side<br/><i>De bakker is aan de rechterkant.</i>"]:::expr
    w117["<b>de afstand</b><br/>distance<br/><i>De afstand is tien kilometer.</i>"]:::noun
    w123["<b>de richting</b><br/>direction<br/><i>Welke richting moet ik op?</i>"]:::noun
    w124["<b>de hoek</b><br/>corner<br/><i>De winkel is op de hoek.</i>"]:::noun
    w126["<b>van ... naar</b><br/>from ... to<br/><i>Ik fiets van huis naar werk.</i>"]:::link
    w117 ~~~ w126
    w111 -.-|same root| w112
    w112 -.-|same root| w113
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### On the road

```mermaid
flowchart TB
    w114["<b>het verkeer</b><br/>traffic<br/><i>Er is veel verkeer.</i>"]:::noun
    w115["<b>de file</b><br/>traffic jam<br/><i>Ik sta in de file.</i>"]:::noun
    w119["<b>de vertraging</b><br/>delay<br/><i>De trein heeft tien minuten vertraging.</i>"]:::noun
    w122["<b>de straat</b><br/>street<br/><i>Ik woon in deze straat.</i>"]:::noun
    w115 ---|similar| w119
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Places

```mermaid
flowchart TB
    w116["<b>de kaart</b><br/>map; card<br/><i>Kijk op de kaart.</i>"]:::noun
    w118["<b>het strand</b><br/>beach<br/><i>We gaan naar het strand.</i>"]:::noun
    w120["<b>het vliegveld</b><br/>airport<br/><i>We rijden naar het vliegveld.</i>"]:::noun
    w121["<b>het vliegtuig</b><br/>airplane<br/><i>Het vliegtuig landt om drie uur.</i>"]:::noun
    w125["<b>het meer</b><br/>lake<br/><i>We zwemmen in het meer.</i>"]:::noun
    w104["<b>vliegen</b><br/>to fly<br/><small>see: Moving &amp; going</small>"]:::ghost
    w104 -.-|same root| w121
    w121 -.-|same root| w120
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Home & free time (39 words)

### Housework & food

```mermaid
flowchart TB
    w132["<b>bewaren</b><br/>to keep, store<br/><i>Bewaar de bon goed.</i>"]:::verb
    w133["<b>opruimen</b><br/>to tidy up<br/><i>Ik ruim mijn kamer op.</i>"]:::verb
    w134["<b>afwassen</b><br/>to do the dishes<br/><i>Wie gaat er afwassen?</i>"]:::verb
    w139["<b>eten – at</b><br/>to eat – ate<br/><i>Gisteren at ik pizza.</i>"]:::verb
    w149["<b>koffie / thee zetten</b><br/>to make coffee / tea<br/><i>Ik zet heerlijke koffie.</i>"]:::expr
    w150["<b>Eet smakelijk!</b><br/>Enjoy your meal!<br/><i>Het eten staat klaar. Eet smakelijk!</i>"]:::expr
    w153["<b>de maaltijd</b><br/>meal<br/><i>Het ontbijt is een belangrijke maaltijd.</i>"]:::noun
    w159["<b>het huishouden</b><br/>household; housework<br/><i>Wie doet het huishouden bij jullie?</i>"]:::noun
    w132 ~~~ w149
    w133 ~~~ w150
    w134 ~~~ w159
    w139 ---|similar| w153
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Relaxing

```mermaid
flowchart TB
    w136["<b>kijken – gekeken</b><br/>to look, watch<br/><i>We hebben naar een film gekeken.</i>"]:::verb
    w137["<b>slapen – sliepen</b><br/>to sleep – slept<br/><i>De kinderen sliepen al.</i>"]:::verb
    w138["<b>uitslapen – uitgeslapen</b><br/>to sleep in<br/><i>Zaterdag slaap ik lekker uit.</i>"]:::verb
    w140["<b>lezen – las</b><br/>to read – read<br/><i>Gisteren las ik een boek.</i>"]:::verb
    w143["<b>bladeren (door)</b><br/>to leaf through; leaves<br/><i>Ik blader door een tijdschrift.</i>"]:::verb
    w144["<b>genieten van de rust</b><br/>to enjoy the peace and quiet<br/><i>In de tuin geniet ik van de rust.</i>"]:::expr
    w147["<b>gaan staan / gaan zitten / gaan liggen</b><br/>to stand up / sit down / lie down<br/><i>Ga maar zitten.</i>"]:::expr
    w148["<b>in de open lucht</b><br/>in the open air, outdoors<br/><i>We eten graag in de open lucht.</i>"]:::expr
    w136 ~~~ w144
    w140 ~~~ w147
    w143 ~~~ w148
    w137 -.-|same root| w138
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Parties & hobbies

```mermaid
flowchart TB
    w127["<b>zingen – gezongen</b><br/>to sing – sung<br/><i>Wij hebben een lied gezongen.</i>"]:::verb
    w128["<b>uitnodigen</b><br/>to invite<br/><i>Ik nodig je uit voor mijn feest.</i>"]:::verb
    w129["<b>vieren</b><br/>to celebrate<br/><i>We vieren mijn verjaardag.</i>"]:::verb
    w130["<b>draaien</b><br/>to turn; to play, be showing (film, music)<br/><i>Welke film draait er vanavond?</i>"]:::verb
    w131["<b>langskomen</b><br/>to come by, drop in<br/><i>Kom morgen maar even langs.</i>"]:::verb
    w135["<b>tekenen</b><br/>to draw; to sign<br/><i>Ik teken een grafiek.</i>"]:::verb
    w142["<b>verzamelen</b><br/>to collect, gather<br/><i>Hij verzamelt postzegels.</i>"]:::verb
    w145["<b>op ... zitten</b><br/>to go to, be a member of<br/><i>Mijn zoon zit op voetbal.</i>"]:::expr
    w146["<b>ter gelegenheid van</b><br/>on the occasion of<br/><i>Ter gelegenheid van zijn verjaardag geven we een feest.</i>"]:::expr
    w151["<b>het lid</b><br/>member<br/><i>Ik ben lid van een sportclub.</i>"]:::noun
    w152["<b>het lied</b><br/>song<br/><i>Dit lied is mooi.</i>"]:::noun
    w156["<b>het feest</b><br/>party, celebration<br/><i>Kom je naar mijn feest?</i>"]:::noun
    w157["<b>het gedicht</b><br/>poem<br/><i>Zij schrijft een gedicht.</i>"]:::noun
    w158["<b>het spelletje</b><br/>game<br/><i>We spelen een spelletje.</i>"]:::noun
    w130 ~~~ w146
    w135 ~~~ w157
    w142 ~~~ w158
    w127 -.-|same root| w152
    w129 ---|similar| w156
    w128 ---|similar| w131
    w145 ---|similar| w151
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### The house

```mermaid
flowchart TB
    w141["<b>hangen</b><br/>to hang<br/><i>De jas hangt aan de kapstok.</i>"]:::verb
    w154["<b>de tuin</b><br/>garden<br/><i>Ik werk in de tuin.</i>"]:::noun
    w155["<b>het veld</b><br/>field<br/><i>De koeien staan in het veld.</i>"]:::noun
    w160["<b>het beeld</b><br/>statue, sculpture; image<br/><i>In het park staan mooie beelden.</i>"]:::noun
    w161["<b>de verdieping</b><br/>floor, storey<br/><i>Ik woon op de derde verdieping.</i>"]:::noun
    w162["<b>de trap</b><br/>stairs, staircase<br/><i>Neem de trap naar boven.</i>"]:::noun
    w163["<b>de huisgenoot</b><br/>housemate<br/><i>Mijn huisgenoten koken samen.</i>"]:::noun
    w164["<b>de omgeving</b><br/>surroundings, area, environment<br/><i>Ik woon in een rustige omgeving.</i>"]:::noun
    w165["<b>de muur</b><br/>wall<br/><i>Er hangt een klok aan de muur.</i>"]:::noun
    w141 ~~~ w160
    w154 ~~~ w163
    w155 ~~~ w164
    w160 ~~~ w165
    w161 ---|similar| w162
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Society & news (80 words)

### Going up & down

```mermaid
flowchart TB
    w166["<b>ontstaan</b><br/>to originate, arise<br/><i>Het probleem is gisteren ontstaan.</i>"]:::verb
    w167["<b>ontwikkeld</b><br/>developed<br/><i>De stad heeft zich snel ontwikkeld.</i>"]:::verb
    w169["<b>toenemen</b><br/>to increase<br/><i>Het verkeer neemt toe.</i>"]:::verb
    w173["<b>groeien</b><br/>to grow<br/><i>De stad is snel gegroeid.</i>"]:::verb
    w174["<b>afnemen</b><br/>to decrease<br/><i>Het aantal boeren is afgenomen.</i>"]:::verb
    w175["<b>dalen</b><br/>to drop, go down<br/><i>De prijzen zijn gedaald.</i>"]:::verb
    w176["<b>stijgen</b><br/>to rise, go up<br/><i>De prijzen stijgen steeds.</i>"]:::verb
    w201["<b>de ontwikkeling</b><br/>development<br/><i>De ontwikkeling van het kind gaat goed.</i>"]:::noun
    w215["<b>de bevolking</b><br/>population<br/><i>De bevolking van Nederland groeit.</i>"]:::noun
    w216["<b>de groei</b><br/>growth<br/><i>De groei van de stad is groot.</i>"]:::noun
    w169 <-->|opposite| w174
    w176 <-->|opposite| w175
    w169 ---|similar| w176
    w174 ---|similar| w175
    w173 -.-|same root| w216
    w167 -.-|same root| w201
    w194["<b>tot stand komen</b><br/>to come into being<br/><small>see: Making things happen</small>"]:::ghost
    w166 ---|similar| w194
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Politics

```mermaid
flowchart TB
    w177["<b>gelden</b><br/>to apply, be valid<br/><i>Deze regel geldt voor iedereen.</i>"]:::verb
    w181["<b>stemmen (op)</b><br/>to vote (for)<br/><i>Op wie ga je stemmen?</i>"]:::verb
    w182["<b>beslissen</b><br/>to decide<br/><i>De raad beslist over het plan.</i>"]:::verb
    w185["<b>verplichten (om te)</b><br/>to oblige, force (to)<br/><i>De wet verplicht ons om belasting te betalen.</i>"]:::verb
    w190["<b>aannemen</b><br/>to pass (a law); to accept; to hire<br/><i>De wet is aangenomen.</i>"]:::verb
    w191["<b>beperken</b><br/>to limit, restrict<br/><i>We moeten het gebruik van plastic beperken.</i>"]:::verb
    w192["<b>eisen</b><br/>to demand<br/><i>De werknemers eisen meer loon.</i>"]:::verb
    w205["<b>de stem</b><br/>voice; vote<br/><i>Zij heeft een mooie stem.</i>"]:::noun
    w223["<b>de gemeenteraad</b><br/>municipal council<br/><i>De gemeenteraad vergadert vanavond.</i>"]:::noun
    w224["<b>de verkiezingen</b><br/>elections<br/><i>In maart zijn er verkiezingen.</i>"]:::noun
    w226["<b>het beleid</b><br/>policy<br/><i>Het nieuwe beleid begint in januari.</i>"]:::noun
    w229["<b>de Kamer</b><br/>parliament (the House)<br/><i>De Kamer stemt over de nieuwe wet.</i>"]:::noun
    w230["<b>de minister</b><br/>minister<br/><i>De minister geeft een persconferentie.</i>"]:::noun
    w231["<b>het bestuur</b><br/>government, administration; board<br/><i>Het bestuur van de club vergadert vandaag.</i>"]:::noun
    w232["<b>het debat</b><br/>debate<br/><i>Het debat duurde lang.</i>"]:::noun
    w233["<b>de kritiek</b><br/>criticism<br/><i>Er is veel kritiek op het plan.</i>"]:::noun
    w234["<b>de macht</b><br/>power<br/><i>De regering heeft veel macht.</i>"]:::noun
    w235["<b>de wet</b><br/>law<br/><i>Er komt een nieuwe wet.</i>"]:::noun
    w236["<b>de politicus</b><br/>politician<br/><i>Veel politici waren er.</i>"]:::noun
    w237["<b>de vertegenwoordiger</b><br/>representative<br/><i>Hij is een vertegenwoordiger van de bewoners.</i>"]:::noun
    w177 ~~~ w192
    w185 ~~~ w223
    w191 ~~~ w226
    w192 ~~~ w229
    w223 ~~~ w230
    w226 ~~~ w231
    w229 ~~~ w232
    w230 ~~~ w233
    w231 ~~~ w234
    w232 ~~~ w235
    w233 ~~~ w236
    w234 ~~~ w237
    w181 -.-|same root| w205
    w181 ---|similar| w224
    w182 ---|similar| w190
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Crime & danger

```mermaid
flowchart TB
    w170["<b>verbieden – verboden</b><br/>to forbid – forbidden<br/><i>Roken is hier verboden.</i>"]:::verb
    w171["<b>stelen</b><br/>to steal<br/><i>Iemand heeft mijn fiets gestolen.</i>"]:::verb
    w172["<b>inbreken</b><br/>to break in<br/><i>Er is ingebroken in ons huis.</i>"]:::verb
    w199["<b>aangifte doen</b><br/>to report (to the police)<br/><i>Ik doe aangifte bij de politie.</i>"]:::expr
    w208["<b>het slachtoffer</b><br/>victim<br/><i>Er waren geen slachtoffers.</i>"]:::noun
    w209["<b>het gevaar</b><br/>danger<br/><i>Er is geen gevaar.</i>"]:::noun
    w210["<b>de boete</b><br/>fine<br/><i>Ik kreeg een boete van 50 euro.</i>"]:::noun
    w212["<b>de ramp</b><br/>disaster<br/><i>De overstroming was een ramp.</i>"]:::noun
    w225["<b>het bewijs</b><br/>proof, evidence<br/><i>Er is geen bewijs.</i>"]:::noun
    w238["<b>het geweld</b><br/>violence<br/><i>Geweld is nooit een oplossing.</i>"]:::noun
    w170 ~~~ w209
    w199 ~~~ w210
    w208 ~~~ w212
    w209 ~~~ w225
    w210 ~~~ w238
    w171 ---|similar| w172
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### The council & permits

```mermaid
flowchart TB
    w168["<b>aanvragen</b><br/>to apply for<br/><i>Ik vraag een paspoort aan.</i>"]:::verb
    w197["<b>ergens terechtkunnen</b><br/>to be able to go (somewhere for help)<br/><i>Met vragen kunt u bij de balie terecht.</i>"]:::expr
    w202["<b>de verblijfsvergunning</b><br/>residence permit<br/><i>Ik heb een verblijfsvergunning.</i>"]:::noun
    w203["<b>de vergunning</b><br/>permit<br/><i>Voor dit werk heb je een vergunning nodig.</i>"]:::noun
    w204["<b>de dienst</b><br/>service<br/><i>Deze dienst is gratis.</i>"]:::noun
    w213["<b>de ambtenaar</b><br/>civil servant; registrar (at a wedding)<br/><i>De ambtenaar trouwt het paar.</i>"]:::noun
    w218["<b>de vergaderstad</b><br/>city for meetings and conferences<br/><i>Den Haag is een bekende vergaderstad.</i>"]:::noun
    w219["<b>de verhuizing</b><br/>move (to a new home)<br/><i>Ik moet mijn verhuizing doorgeven aan de gemeente.</i>"]:::noun
    w220["<b>burgerzaken</b><br/>civil affairs (council department)<br/><i>Voor een paspoort ga je naar burgerzaken.</i>"]:::noun
    w221["<b>het dorp</b><br/>village<br/><i>Ze woont in een klein dorp.</i>"]:::noun
    w222["<b>het stadsdeel</b><br/>district (of a city)<br/><i>Amsterdam heeft zeven stadsdelen.</i>"]:::noun
    w168 ~~~ w213
    w197 ~~~ w218
    w204 ~~~ w219
    w213 ~~~ w220
    w218 ~~~ w221
    w219 ~~~ w222
    w202 -.-|same root| w203
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Society & values

```mermaid
flowchart TB
    w200["<b>de rechten</b><br/>rights<br/><i>Iedereen heeft rechten.</i>"]:::noun
    w206["<b>het gebrek</b><br/>lack, shortage<br/><i>Er is een gebrek aan woningen.</i>"]:::noun
    w207["<b>de gebeurtenis</b><br/>event<br/><i>Het was een bijzondere gebeurtenis.</i>"]:::noun
    w214["<b>de samenleving</b><br/>society<br/><i>De samenleving verandert snel.</i>"]:::noun
    w217["<b>het geloof</b><br/>faith, belief<br/><i>Zijn geloof is belangrijk voor hem.</i>"]:::noun
    w227["<b>het gedrag</b><br/>behaviour<br/><i>Zijn gedrag is niet goed.</i>"]:::noun
    w228["<b>het vertrouwen (in)</b><br/>trust, confidence (in)<br/><i>Ik heb vertrouwen in jou.</i>"]:::noun
    w239["<b>de maatschappij</b><br/>society; company<br/><i>Hij wil iets doen voor de maatschappij.</i>"]:::noun
    w240["<b>betrokken</b><br/>involved<br/><i>Hij is erg betrokken bij de school.</i>"]:::adj
    w241["<b>maatschappelijk</b><br/>social, societal<br/><i>Dat is een groot maatschappelijk probleem.</i>"]:::adj
    w242["<b>duurzaam</b><br/>sustainable; durable<br/><i>We kiezen voor duurzame energie.</i>"]:::adj
    w243["<b>verbindend</b><br/>connecting, unifying<br/><i>De koning heeft een verbindende rol.</i>"]:::adj
    w244["<b>gelijk (equal)</b><br/>equal, the same<br/><i>Mannen en vrouwen hebben gelijke rechten.</i>"]:::adj
    w245["<b>massaal</b><br/>in large numbers, en masse<br/><i>Mensen gingen massaal de straat op.</i>"]:::adv
    w200 ~~~ w217
    w206 ~~~ w227
    w207 ~~~ w228
    w217 ~~~ w240
    w227 ~~~ w241
    w228 ~~~ w242
    w240 ~~~ w243
    w241 ~~~ w244
    w242 ~~~ w245
    w214 <-.->|mix-up!| w239
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Making things happen

```mermaid
flowchart TB
    w178["<b>ontdekken</b><br/>to discover<br/><i>Ze hebben een nieuw eiland ontdekt.</i>"]:::verb
    w179["<b>veroorzaken</b><br/>to cause<br/><i>De storm veroorzaakt veel schade.</i>"]:::verb
    w180["<b>bouwen</b><br/>to build<br/><i>Ze bouwen nieuwe huizen.</i>"]:::verb
    w183["<b>realiseren</b><br/>to achieve, make happen; (zich) to realize<br/><i>De gemeente wil 500 nieuwe woningen realiseren.</i>"]:::verb
    w184["<b>plaatsvinden</b><br/>to take place<br/><i>Het concert vindt plaats in het park.</i>"]:::verb
    w186["<b>organiseren</b><br/>to organize<br/><i>Wij organiseren een feest.</i>"]:::verb
    w187["<b>bespreken</b><br/>to discuss<br/><i>We bespreken het plan morgen.</i>"]:::verb
    w188["<b>voeren</b><br/>to conduct, carry on<br/><i>De Kamer voert een debat.</i>"]:::verb
    w189["<b>weigeren</b><br/>to refuse<br/><i>Hij weigert te betalen.</i>"]:::verb
    w193["<b>oorlog voeren</b><br/>to wage war<br/><i>De twee landen voerden oorlog.</i>"]:::expr
    w194["<b>tot stand komen</b><br/>to come into being<br/><i>Het plan kwam snel tot stand.</i>"]:::expr
    w195["<b>in bezit nemen</b><br/>to take possession of<br/><i>De soldaten namen de stad in bezit.</i>"]:::expr
    w196["<b>in bezit genomen worden door</b><br/>to be taken possession of by<br/><i>Het huis werd in bezit genomen door de bank.</i>"]:::expr
    w198["<b>ter herinnering aan</b><br/>in memory of<br/><i>Ter herinnering aan de slachtoffers staat er een monument.</i>"]:::expr
    w211["<b>de onbekende</b><br/>stranger<br/><i>Praat niet met onbekenden.</i>"]:::noun
    w178 ~~~ w183
    w179 ~~~ w184
    w180 ~~~ w186
    w183 ~~~ w187
    w184 ~~~ w189
    w186 ~~~ w198
    w187 ~~~ w211
    w166["<b>ontstaan</b><br/>to originate, arise<br/><small>see: Going up &amp; down</small>"]:::ghost
    w166 ---|similar| w194
    w195 -.-|same root| w196
    w188 -.-|same root| w193
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Talking & thinking (54 words)

### Knowing & remembering

```mermaid
flowchart TB
    w246["<b>herinneren aan</b><br/>to remind of<br/><i>Deze foto herinnert mij aan mijn vader.</i>"]:::verb
    w254["<b>herkennen</b><br/>to recognize<br/><i>Ik herken hem niet.</i>"]:::verb
    w262["<b>beseffen</b><br/>to realize<br/><i>Ik besefte niet dat het zo laat was.</i>"]:::verb
    w263["<b>merken</b><br/>to notice<br/><i>Heb je gemerkt dat hij weg is?</i>"]:::verb
    w265["<b>onthouden</b><br/>to remember (keep in memory)<br/><i>Ik kan geen namen onthouden.</i>"]:::verb
    w268["<b>weten – wist</b><br/>to know (a fact) – knew<br/><i>Ik wist het niet.</i>"]:::verb
    w269["<b>kennen – gekend</b><br/>to know (a person, a place)<br/><i>Ik ken hem al tien jaar.</i>"]:::verb
    w278["<b>zich herinneren</b><br/>to remember<br/><i>Ik herinner me die dag nog goed.</i>"]:::verb
    w268 <-.->|mix-up!| w269
    w265 <-.->|mix-up!| w278
    w278 <-.->|mix-up!| w246
    w262 <-.->|mix-up!| w263
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Saying & explaining

```mermaid
flowchart TB
    w250["<b>beweren</b><br/>to claim<br/><i>Hij beweert dat het waar is.</i>"]:::verb
    w256["<b>wijzen op</b><br/>to point to, point out<br/><i>Hij wijst op de gevaren.</i>"]:::verb
    w257["<b>tonen</b><br/>to show<br/><i>Kunt u uw paspoort tonen?</i>"]:::verb
    w258["<b>uitleggen</b><br/>to explain<br/><i>De docent legt de grammatica uit.</i>"]:::verb
    w259["<b>noemen</b><br/>to call, name; to mention<br/><i>We noemen hem Jan.</i>"]:::verb
    w260["<b>beloven – beloofden</b><br/>to promise – promised<br/><i>Ik beloof het.</i>"]:::verb
    w261["<b>vertellen – vertelden</b><br/>to tell – told<br/><i>Zij vertelden een mooi verhaal.</i>"]:::verb
    w264["<b>verklaren</b><br/>to explain; to declare<br/><i>Hoe verklaar je dat?</i>"]:::verb
    w274["<b>reageren (op)</b><br/>to react, respond (to)<br/><i>Hoe reageerde hij op het nieuws?</i>"]:::verb
    w275["<b>overtuigen</b><br/>to convince<br/><i>Ze heeft mij overtuigd.</i>"]:::verb
    w279["<b>toegeven</b><br/>to admit; to give in<br/><i>Ik moet toegeven dat je gelijk hebt.</i>"]:::verb
    w280["<b>een gesprek voeren</b><br/>to have a conversation<br/><i>Ik voer een gesprek met mijn baas.</i>"]:::expr
    w283["<b>laat me ...</b><br/>let me ...<br/><i>Laat me even kijken.</i>"]:::expr
    w285["<b>het hebben over</b><br/>to talk about<br/><i>Waar heb je het over?</i>"]:::expr
    w286["<b>afgesproken!</b><br/>deal! agreed!<br/><i>Morgen om acht uur? Afgesproken!</i>"]:::expr
    w287["<b>klaar is Kees</b><br/>done! that's it!<br/><i>Even op de knop drukken en klaar is Kees.</i>"]:::expr
    w256 ~~~ w260
    w257 ~~~ w261
    w259 ~~~ w274
    w260 ~~~ w275
    w261 ~~~ w279
    w274 ~~~ w283
    w275 ~~~ w286
    w279 ~~~ w287
    w258 ---|similar| w264
    w251["<b>bewijzen – bewezen</b><br/>to prove – proven<br/><small>see: Deciding &amp; judging</small>"]:::ghost
    w250 <-.->|mix-up!| w251
    w280 ---|similar| w285
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Deciding & judging

```mermaid
flowchart TB
    w247["<b>blijken – bleek</b><br/>to turn out (to be)<br/><i>Het bleek een fout te zijn.</i>"]:::verb
    w248["<b>vergelijken</b><br/>to compare<br/><i>Ik vergelijk twee telefoons.</i>"]:::verb
    w249["<b>beschouwen</b><br/>to consider, regard<br/><i>Ik beschouw hem als een vriend.</i>"]:::verb
    w251["<b>bewijzen – bewezen</b><br/>to prove – proven<br/><i>Dat is niet bewezen.</i>"]:::verb
    w252["<b>geloven</b><br/>to believe<br/><i>Ik geloof je.</i>"]:::verb
    w253["<b>bepalen</b><br/>to determine, decide<br/><i>Het weer bepaalt wat we doen.</i>"]:::verb
    w255["<b>bedenken</b><br/>to think up, come up with<br/><i>Ik heb een plan bedacht.</i>"]:::verb
    w266["<b>vaststellen</b><br/>to determine, establish<br/><i>De dokter stelde vast dat mijn arm gebroken was.</i>"]:::verb
    w267["<b>stellen</b><br/>to set; to put<br/><i>Mag ik een vraag stellen?</i>"]:::verb
    w270["<b>betreffen</b><br/>to concern<br/><i>Deze brief betreft uw aanvraag.</i>"]:::verb
    w271["<b>bedoelen</b><br/>to mean<br/><i>Wat bedoel je?</i>"]:::verb
    w272["<b>nadenken (over)</b><br/>to think (about), reflect<br/><i>Ik moet erover nadenken.</i>"]:::verb
    w273["<b>besluiten</b><br/>to decide<br/><i>Ik heb besloten om te verhuizen.</i>"]:::verb
    w276["<b>zich voorstellen</b><br/>to imagine; to introduce oneself<br/><i>Kun je je dat voorstellen?</i>"]:::verb
    w277["<b>opvallen</b><br/>to stand out, be noticeable<br/><i>Het valt me op dat hij stil is.</i>"]:::verb
    w281["<b>leiden tot</b><br/>to lead to<br/><i>Stress kan leiden tot ziekte.</i>"]:::expr
    w289["<b>rekening houden met</b><br/>to take into account<br/><i>We houden rekening met het weer.</i>"]:::expr
    w293["<b>een beslissing nemen</b><br/>to make a decision<br/><i>Ik heb een beslissing genomen.</i>"]:::expr
    w247 ~~~ w255
    w248 ~~~ w267
    w249 ~~~ w270
    w255 ~~~ w271
    w267 ~~~ w272
    w270 ~~~ w277
    w271 ~~~ w281
    w272 ~~~ w289
    w253 <-.->|mix-up!| w273
    w266 ---|similar| w253
    w250["<b>beweren</b><br/>to claim<br/><small>see: Saying &amp; explaining</small>"]:::ghost
    w250 <-.->|mix-up!| w251
    w294["<b>de waarheid</b><br/>truth<br/><small>see: Ideas</small>"]:::ghost
    w252 ---|similar| w294
    w273 -.-|same root| w293
    w296["<b>het voorstel</b><br/>proposal, suggestion<br/><small>see: Ideas</small>"]:::ghost
    w296 -.-|same root| w276
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Handy phrases

```mermaid
flowchart TB
    w282["<b>zo zie je maar</b><br/>it goes to show<br/><i>Zo zie je maar: oefenen helpt.</i>"]:::expr
    w284["<b>zoiets</b><br/>something like that<br/><i>Ik heb zoiets nog nooit gezien.</i>"]:::expr
    w288["<b>Ik zie het al ...</b><br/>I can already picture it ...; I can see where this is going<br/><i>Ik zie het al: morgen regent het weer.</i>"]:::expr
    w290["<b>een verhaal apart</b><br/>a story of its own, a special case<br/><i>Zeeland, in het zuidwesten, is een verhaal apart.</i>"]:::expr
    w291["<b>in veel opzichten</b><br/>in many respects<br/><i>In veel opzichten is het beter.</i>"]:::expr
    w292["<b>een kwestie van</b><br/>a matter of<br/><i>Het is een kwestie van tijd.</i>"]:::expr
    w282 ~~~ w290
    w284 ~~~ w291
    w288 ~~~ w292
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Ideas

```mermaid
flowchart TB
    w294["<b>de waarheid</b><br/>truth<br/><i>Vertel de waarheid.</i>"]:::noun
    w295["<b>de raad</b><br/>advice; council<br/><i>Kun je me raad geven?</i>"]:::noun
    w296["<b>het voorstel</b><br/>proposal, suggestion<br/><i>Dat is een goed voorstel.</i>"]:::noun
    w297["<b>het punt</b><br/>point<br/><i>Dat is een goed punt.</i>"]:::noun
    w298["<b>duidelijk</b><br/>clear, clearly<br/><i>Is dat duidelijk?</i>"]:::adj
    w299["<b>concreet</b><br/>concrete, specific<br/><i>Kun je een concreet voorbeeld geven?</i>"]:::adj
    w295 ~~~ w299
    w252["<b>geloven</b><br/>to believe<br/><small>see: Deciding &amp; judging</small>"]:::ghost
    w252 ---|similar| w294
    w276["<b>zich voorstellen</b><br/>to imagine; to introduce oneself<br/><small>see: Deciding &amp; judging</small>"]:::ghost
    w296 -.-|same root| w276
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Feelings & opinions (58 words)

### Wishes & hopes

```mermaid
flowchart TB
    w310["<b>het liefst</b><br/>most of all, preferably<br/><i>Ik drink het liefst thee.</i>"]:::expr
    w315["<b>Ik hoop dat ...</b><br/>I hope that ...<br/><i>Ik hoop dat het morgen mooi weer is.</i>"]:::expr
    w316["<b>Ik wou dat ...</b><br/>I wish (that) ...<br/><i>Ik wou dat ik meer tijd had.</i>"]:::expr
    w317["<b>Was het maar ...</b><br/>If only it were ...<br/><i>Was het maar weekend!</i>"]:::expr
    w318["<b>Ik wens je ...</b><br/>I wish you ...<br/><i>Ik wens je veel succes!</i>"]:::expr
    w319["<b>Ik zou graag ... willen</b><br/>I would like to ...<br/><i>Ik zou graag een afspraak willen maken.</i>"]:::expr
    w320["<b>zin hebben in</b><br/>to feel like, look forward to<br/><i>Ik heb zin in pizza.</i>"]:::expr
    w321["<b>uitkijken naar</b><br/>to look forward to<br/><i>Ik kijk uit naar de vakantie.</i>"]:::expr
    w322["<b>Het zou leuk zijn als ...</b><br/>It would be nice if ...<br/><i>Het zou leuk zijn als je komt.</i>"]:::expr
    w323["<b>de voorkeur</b><br/>preference<br/><i>Mijn voorkeur gaat naar de trein.</i>"]:::noun
    w324["<b>de hoop</b><br/>hope<br/><i>Ik heb hoop.</i>"]:::noun
    w328["<b>de verwachting</b><br/>expectation<br/><i>Het resultaat was beter dan de verwachting.</i>"]:::noun
    w356["<b>liever</b><br/>rather<br/><i>Ik drink liever thee.</i>"]:::adv
    w357["<b>hopelijk</b><br/>hopefully<br/><i>Hopelijk kom je snel weer.</i>"]:::adv
    w318 ~~~ w328
    w315 -.-|same root| w324
    w324 -.-|same root| w357
    w320 ---|similar| w321
    w310 -.-|same root| w356
    w356 ---|similar| w323
    w316 ---|similar| w317
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Opinions

```mermaid
flowchart TB
    w304["<b>klagen (over)</b><br/>to complain (about)<br/><i>Hij klaagt altijd over het weer.</i>"]:::verb
    w305["<b>twijfelen (over / aan)</b><br/>to doubt, have doubts<br/><i>Ik twijfel over deze keuze.</i>"]:::verb
    w306["<b>de moeite waard</b><br/>worth the effort<br/><i>Het museum is de moeite waard.</i>"]:::expr
    w307["<b>gelijk hebben</b><br/>to be right<br/><i>Je hebt gelijk.</i>"]:::expr
    w312["<b>het eens zijn met</b><br/>to agree with<br/><i>Daar ben ik het helemaal mee eens.</i>"]:::expr
    w314["<b>dom van me</b><br/>stupid of me<br/><i>Ik ben mijn sleutels vergeten. Dom van me!</i>"]:::expr
    w325["<b>de indruk</b><br/>impression<br/><i>Hij maakt een goede indruk.</i>"]:::noun
    w326["<b>de mening</b><br/>opinion<br/><i>Wat is jouw mening?</i>"]:::noun
    w304 ~~~ w314
    w305 ~~~ w325
    w306 ~~~ w326
    w312 ---|similar| w307
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### How you feel

```mermaid
flowchart TB
    w300["<b>genieten van</b><br/>to enjoy<br/><i>Ik geniet van de zon.</i>"]:::verb
    w301["<b>meevallen</b><br/>to be better than expected<br/><i>Het examen viel mee.</i>"]:::verb
    w302["<b>lachen – gelachen</b><br/>to laugh<br/><i>We hebben veel gelachen.</i>"]:::verb
    w303["<b>zich vervelen</b><br/>to be bored<br/><i>De kinderen vervelen zich.</i>"]:::verb
    w308["<b>behoefte hebben aan</b><br/>to need, have a need for<br/><i>Ik heb behoefte aan rust.</i>"]:::expr
    w309["<b>belangstelling hebben voor</b><br/>to be interested in<br/><i>Ik heb belangstelling voor kunst.</i>"]:::expr
    w311["<b>blij zijn met</b><br/>to be happy with<br/><i>Ik ben blij met mijn nieuwe fiets.</i>"]:::expr
    w313["<b>bang voor</b><br/>afraid of<br/><i>Mijn zoon is bang voor honden.</i>"]:::expr
    w327["<b>het gevoel</b><br/>feeling<br/><i>Ik heb een goed gevoel.</i>"]:::noun
    w337["<b>gelukkig</b><br/>happy; luckily<br/><i>Gelukkig regent het niet.</i>"]:::adj
    w344["<b>verbaasd</b><br/>surprised<br/><i>Ik was verbaasd over de prijs.</i>"]:::adj
    w345["<b>tevreden</b><br/>satisfied, content<br/><i>Ik ben tevreden over mijn werk.</i>"]:::adj
    w347["<b>blij</b><br/>happy, glad<br/><i>Ik ben blij dat je er bent.</i>"]:::adj
    w349["<b>bewust</b><br/>conscious(ly), aware<br/><i>Ik kies bewust voor de fiets.</i>"]:::adj
    w350["<b>bereid (om te)</b><br/>willing, prepared<br/><i>Ik ben bereid om te helpen.</i>"]:::adj
    w353["<b>onrustig</b><br/>restless, uneasy<br/><i>De kinderen zijn onrustig.</i>"]:::adj
    w300 ~~~ w308
    w301 ~~~ w309
    w302 ~~~ w311
    w308 ~~~ w313
    w309 ~~~ w327
    w311 ~~~ w344
    w313 ~~~ w345
    w327 ~~~ w349
    w344 ~~~ w350
    w345 ~~~ w353
    w347 <-.->|mix-up!| w337
    w346["<b>vervelend</b><br/>annoying, boring<br/><small>see: Negative words</small>"]:::ghost
    w303 -.-|same root| w346
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Positive words

```mermaid
flowchart TB
    w331["<b>spannend</b><br/>exciting, tense<br/><i>De film is spannend.</i>"]:::adj
    w333["<b>gezellig</b><br/>cosy, pleasant, fun (with people)<br/><i>Het was een gezellige avond.</i>"]:::adj
    w334["<b>aardig</b><br/>nice, kind<br/><i>Mijn buurman is erg aardig.</i>"]:::adj
    w338["<b>geweldig</b><br/>great, wonderful<br/><i>Het feest was geweldig!</i>"]:::adj
    w340["<b>heerlijk</b><br/>lovely, delicious<br/><i>Het eten is heerlijk.</i>"]:::adj
    w342["<b>bijzonder</b><br/>special; remarkable<br/><i>Het was een bijzondere dag.</i>"]:::adj
    w343["<b>prachtig</b><br/>beautiful, gorgeous<br/><i>Wat een prachtige dag!</i>"]:::adj
    w354["<b>eerlijk</b><br/>honest; fair<br/><i>Eerlijk gezegd vind ik het niet leuk.</i>"]:::adj
    w355["<b>uitstekend</b><br/>excellent<br/><i>Je Nederlands is uitstekend!</i>"]:::adj
    w331 ~~~ w340
    w333 ~~~ w342
    w334 ~~~ w343
    w340 ~~~ w354
    w339["<b>vreselijk</b><br/>terrible, horrible<br/><small>see: Negative words</small>"]:::ghost
    w338 <-->|opposite| w339
    w329["<b>slecht</b><br/>bad<br/><small>see: Negative words</small>"]:::ghost
    w329 <-->|opposite| w355
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Negative words

```mermaid
flowchart TB
    w329["<b>slecht</b><br/>bad<br/><i>Het weer is slecht.</i>"]:::adj
    w330["<b>jammer</b><br/>a pity, a shame<br/><i>Wat jammer!</i>"]:::adj
    w332["<b>serieus</b><br/>serious<br/><i>Dit is een serieus probleem.</i>"]:::adj
    w335["<b>vreemd</b><br/>strange; foreign<br/><i>Dat is vreemd.</i>"]:::adj
    w336["<b>raar</b><br/>weird, odd<br/><i>Wat een rare man!</i>"]:::adj
    w339["<b>vreselijk</b><br/>terrible, horrible<br/><i>Het weer is vreselijk.</i>"]:::adj
    w341["<b>lastig</b><br/>difficult, tricky; annoying<br/><i>Deze vraag is lastig.</i>"]:::adj
    w346["<b>vervelend</b><br/>annoying, boring<br/><i>Wat vervelend!</i>"]:::adj
    w348["<b>saai</b><br/>boring<br/><i>De film was saai.</i>"]:::adj
    w351["<b>fel</b><br/>fierce, sharp; bright<br/><i>Er kwam felle kritiek.</i>"]:::adj
    w352["<b>gek</b><br/>crazy, mad; strange<br/><i>Dat is gek!</i>"]:::adj
    w330 ~~~ w351
    w346 <-.->|mix-up!| w348
    w336 <-.->|mix-up!| w335
    w335 <-.->|mix-up!| w352
    w303["<b>zich vervelen</b><br/>to be bored<br/><small>see: How you feel</small>"]:::ghost
    w303 -.-|same root| w346
    w338["<b>geweldig</b><br/>great, wonderful<br/><small>see: Positive words</small>"]:::ghost
    w338 <-->|opposite| w339
    w355["<b>uitstekend</b><br/>excellent<br/><small>see: Positive words</small>"]:::ghost
    w329 <-->|opposite| w355
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Time (44 words)

### The clock

```mermaid
flowchart TB
    w364["<b>Hoe laat is het?</b><br/>What time is it?<br/><i>Hoe laat is het? – Het is acht uur.</i>"]:::expr
    w365["<b>om ... uur</b><br/>at ... o'clock<br/><i>De les begint om negen uur.</i>"]:::expr
    w366["<b>acht uur (8:00)</b><br/>eight o'clock<br/><i>Ik sta om acht uur op.</i>"]:::expr
    w367["<b>vijf over acht (8:05)</b><br/>five past eight<br/><i>De bus komt om vijf over acht.</i>"]:::expr
    w368["<b>kwart over acht (8:15)</b><br/>quarter past eight<br/><i>Ik begin om kwart over acht.</i>"]:::expr
    w369["<b>tien voor half negen (8:20)</b><br/>eight twenty<br/><i>Het is tien voor half negen.</i>"]:::expr
    w370["<b>half negen (8:30)</b><br/>half past eight<br/><i>We eten om half negen.</i>"]:::expr
    w371["<b>vijf over half negen (8:35)</b><br/>eight thirty-five<br/><i>De film begint om vijf over half negen.</i>"]:::expr
    w372["<b>kwart voor negen (8:45)</b><br/>quarter to nine<br/><i>Ik moet er om kwart voor negen zijn.</i>"]:::expr
    w373["<b>tien voor negen (8:50)</b><br/>ten to nine<br/><i>Het is tien voor negen.</i>"]:::expr
    w374["<b>acht uur vijftien (8:15)</b><br/>eight fifteen (official)<br/><i>De trein vertrekt om twintig uur vijftien.</i>"]:::expr
    w364 ~~~ w367
    w365 ~~~ w371
    w366 ~~~ w372
    w367 ~~~ w373
    w368 ---|similar| w374
    w370 ---|similar| w369
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Parts of the day

```mermaid
flowchart TB
    w375["<b>''s ochtends / 's middags / 's avonds / 's nachts</b><br/>in the morning / afternoon / evening / at night<br/><i>Ik werk 's ochtends.</i>"]:::expr
    w391["<b>''s avonds</b><br/>in the evening<br/><i>''s Avonds kijk ik tv.</i>"]:::adv
    w399["<b>overdag</b><br/>during the day<br/><i>Overdag werk ik, 's avonds studeer ik.</i>"]:::adv
    w375 -.-|same root| w391
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### The past

```mermaid
flowchart TB
    w360["<b>de afgelopen ... jaar</b><br/>the past/last ... years<br/><i>De afgelopen twee jaar woon ik hier.</i>"]:::expr
    w363["<b>nog nooit</b><br/>never (yet), never before<br/><i>Ik heb nog nooit sushi gegeten.</i>"]:::expr
    w378["<b>eerder / eerdere</b><br/>earlier; previous<br/><i>In een eerdere les hebben we dit geleerd.</i>"]:::adj
    w387["<b>laatst</b><br/>recently, the other day<br/><i>Ik zag hem laatst in de stad.</i>"]:::adv
    w395["<b>destijds</b><br/>at that time, back then<br/><i>Destijds bestond internet nog niet.</i>"]:::adv
    w396["<b>sindsdien</b><br/>since then<br/><i>Sindsdien woon ik hier.</i>"]:::adv
    w397["<b>aanvankelijk</b><br/>at first, initially<br/><i>Aanvankelijk vond ik het moeilijk.</i>"]:::adv
    w360 ~~~ w387
    w363 ~~~ w395
    w378 ~~~ w396
    w394["<b>uiteindelijk</b><br/>in the end, eventually<br/><small>see: The future</small>"]:::ghost
    w397 <-->|opposite| w394
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Now

```mermaid
flowchart TB
    w361["<b>nog steeds</b><br/>still<br/><i>Hij woont nog steeds in Leiden.</i>"]:::expr
    w380["<b>voorlopig</b><br/>for the time being<br/><i>Ik woon voorlopig bij mijn ouders.</i>"]:::adv
    w381["<b>ondertussen</b><br/>in the meantime<br/><i>Ik kook, ondertussen leest hij.</i>"]:::adv
    w389["<b>inmiddels</b><br/>by now, in the meantime<br/><i>Hij woont inmiddels in Utrecht.</i>"]:::adv
    w390["<b>tegenwoordig</b><br/>nowadays<br/><i>Tegenwoordig werkt iedereen thuis.</i>"]:::adv
    w393["<b>steeds</b><br/>increasingly; always, every time<br/><i>Het wordt steeds drukker.</i>"]:::adv
    w361 <-.->|mix-up!| w393
    w389 <-.->|mix-up!| w381
    w382["<b>telkens</b><br/>every time, time and again<br/><small>see: How often</small>"]:::ghost
    w382 ---|similar| w393
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### The future

```mermaid
flowchart TB
    w359["<b>gaan + infinitive</b><br/>to be going to (future)<br/><i>Morgen ga ik koken.</i>"]:::expr
    w379["<b>straks</b><br/>later, in a bit<br/><i>Ik bel je straks.</i>"]:::adv
    w392["<b>binnenkort</b><br/>soon<br/><i>Binnenkort ga ik op vakantie.</i>"]:::adv
    w394["<b>uiteindelijk</b><br/>in the end, eventually<br/><i>Uiteindelijk heeft hij gewonnen.</i>"]:::adv
    w397["<b>aanvankelijk</b><br/>at first, initially<br/><small>see: The past</small>"]:::ghost
    w397 <-->|opposite| w394
    w379 ---|similar| w392
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### How often

```mermaid
flowchart TB
    w377["<b>af en toe</b><br/>now and then, once in a while<br/><i>Af en toe eet ik vlees.</i>"]:::expr
    w382["<b>telkens</b><br/>every time, time and again<br/><i>Hij komt telkens te laat.</i>"]:::adv
    w383["<b>ooit</b><br/>ever; at some point<br/><i>Ben je ooit in Parijs geweest?</i>"]:::adv
    w385["<b>wel eens</b><br/>sometimes, ever<br/><i>Ik kook wel eens Chinees eten.</i>"]:::adv
    w386["<b>regelmatig</b><br/>regularly<br/><i>Ik sport regelmatig.</i>"]:::adv
    w377 ~~~ w386
    w393["<b>steeds</b><br/>increasingly; always, every time<br/><small>see: Now</small>"]:::ghost
    w382 ---|similar| w393
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Moments & duration

```mermaid
flowchart TB
    w358["<b>aan een eind komen</b><br/>to come to an end<br/><i>De les is aan een eind gekomen.</i>"]:::expr
    w362["<b>aan het begin van</b><br/>at the beginning of<br/><i>Aan het begin van de film was ik moe.</i>"]:::expr
    w376["<b>ergens lang over doen</b><br/>to take a long time (to do something)<br/><i>Hoe lang heb je erover gedaan?</i>"]:::expr
    w384["<b>ineens</b><br/>suddenly<br/><i>Ineens ging het licht uit.</i>"]:::adv
    w388["<b>pas</b><br/>only (just), not until<br/><i>Ik ben pas om tien uur thuis.</i>"]:::adv
    w398["<b>voorbij</b><br/>over, past<br/><i>De zomer is voorbij.</i>"]:::adv
    w400["<b>gedurende</b><br/>during<br/><i>Gedurende de les is het stil.</i>"]:::link
    w401["<b>tijdens</b><br/>during<br/><i>Tijdens de les mag je niet bellen.</i>"]:::link
    w376 ~~~ w398
    w400 <-.->|mix-up!| w401
    w358 <-->|opposite| w362
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## General (97 words)

### Modal & helper verbs

```mermaid
flowchart TB
    w403["<b>zijn – geweest</b><br/>to be – been<br/><i>Ik ben in Amsterdam geweest.</i>"]:::verb
    w404["<b>werd</b><br/>became; was (passive)<br/><i>Het werd koud.</i>"]:::verb
    w407["<b>mogen – mocht</b><br/>may – was allowed to<br/><i>Hij mocht de auto rijden.</i>"]:::verb
    w408["<b>kunnen – konden</b><br/>can – could<br/><i>We konden niet komen.</i>"]:::verb
    w416["<b>zou + infinitive</b><br/>would<br/><i>Ik zou graag een koffie willen.</i>"]:::verb
    w419["<b>doen – deden</b><br/>to do – did (plural)<br/><i>Wat deden jullie gisteren?</i>"]:::verb
    w422["<b>hoeven</b><br/>to need to (only with niet / geen)<br/><i>Je hoeft niet te komen.</i>"]:::verb
    w425["<b>willen – wilden</b><br/>to want – wanted<br/><i>We wilden naar het strand.</i>"]:::verb
    w427["<b>moeten – moest</b><br/>must, have to<br/><i>Ik moet morgen werken.</i>"]:::verb
    w428["<b>zullen – zal</b><br/>will, shall<br/><i>Ik zal je helpen. Zal ik koffie zetten?</i>"]:::verb
    w429["<b>wou / wilde</b><br/>wanted (past of willen)<br/><i>Ik wou net bellen.</i>"]:::verb
    w432["<b>zich laten + infinitive</b><br/>to have/let oneself be ...<br/><i>Hij liet zich testen.</i>"]:::expr
    w452["<b>komen + infinitive</b><br/>to come (in order) to do<br/><i>Ik kom mijn fiets ophalen.</i>"]:::expr
    w453["<b>laten + infinitive</b><br/>to have something done<br/><i>Ik laat mijn haar knippen.</i>"]:::expr
    w403 ~~~ w408
    w404 ~~~ w416
    w407 ~~~ w419
    w408 ~~~ w428
    w416 ~~~ w452
    w425 -.-|same root| w429
    w422 <-.->|mix-up!| w427
    w453 -.-|same root| w432
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Action verbs

```mermaid
flowchart TB
    w402["<b>richten</b><br/>to direct, aim<br/><i>Hij richt de lamp op de tafel.</i>"]:::verb
    w405["<b>meegemaakt</b><br/>experienced, went through<br/><i>Ik heb veel meegemaakt.</i>"]:::verb
    w406["<b>verloor</b><br/>lost<br/><i>Ik verloor mijn sleutels.</i>"]:::verb
    w409["<b>bereiken</b><br/>to reach<br/><i>We hebben ons doel bereikt.</i>"]:::verb
    w410["<b>verdwijnen</b><br/>to disappear<br/><i>Mijn pen is verdwenen.</i>"]:::verb
    w411["<b>tellen</b><br/>to count<br/><i>Elke stem telt.</i>"]:::verb
    w412["<b>oplossen</b><br/>to solve<br/><i>We lossen het probleem op.</i>"]:::verb
    w413["<b>eruitzien</b><br/>to look (like)<br/><i>Je ziet er moe uit.</i>"]:::verb
    w414["<b>vormen</b><br/>to form<br/><i>De provincies vormen samen de Randstad.</i>"]:::verb
    w415["<b>breken</b><br/>to break<br/><i>Ik heb mijn been gebroken.</i>"]:::verb
    w417["<b>behandelen</b><br/>to deal with, cover; to treat<br/><i>In dit hoofdstuk behandelen we drie onderwerpen.</i>"]:::verb
    w418["<b>doorgaan</b><br/>to continue, go on; to go ahead (event)<br/><i>Ga door met lezen.</i>"]:::verb
    w420["<b>regelen</b><br/>to arrange, sort out<br/><i>Ik regel het wel.</i>"]:::verb
    w421["<b>verdelen – verdeeld</b><br/>to divide, share out<br/><i>We verdelen het werk eerlijk.</i>"]:::verb
    w423["<b>kiezen – gekozen</b><br/>to choose – chosen<br/><i>Ik heb voor de rode jas gekozen.</i>"]:::verb
    w424["<b>brengen – gebracht</b><br/>to bring; to deliver<br/><i>De postbode heeft een pakket gebracht.</i>"]:::verb
    w426["<b>meenemen</b><br/>to take along, bring (with you)<br/><i>Neem een paraplu mee.</i>"]:::verb
    w430["<b>aanpassen</b><br/>to adapt, adjust<br/><i>Je moet je aanpassen aan de nieuwe situatie.</i>"]:::verb
    w436["<b>in orde maken</b><br/>to fix, sort out<br/><i>Ik maak de papieren in orde.</i>"]:::expr
    w402 ~~~ w409
    w405 ~~~ w410
    w406 ~~~ w411
    w409 ~~~ w413
    w410 ~~~ w414
    w411 ~~~ w415
    w413 ~~~ w417
    w414 ~~~ w418
    w415 ~~~ w421
    w417 ~~~ w423
    w418 ~~~ w424
    w421 ~~~ w426
    w423 ~~~ w430
    w420 ---|similar| w436
    w472["<b>de oplossing</b><br/>solution<br/><small>see: Cause, result &amp; means</small>"]:::ghost
    w412 -.-|same root| w472
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Belonging & depending

```mermaid
flowchart TB
    w431["<b>op een rij</b><br/>in a row<br/><i>Hier staan de feiten op een rij.</i>"]:::expr
    w433["<b>afhangen van</b><br/>to depend on<br/><i>Het hangt van het weer af.</i>"]:::expr
    w434["<b>afhankelijk van</b><br/>depending on, dependent on<br/><i>Mijn plan is afhankelijk van het weer.</i>"]:::expr
    w435["<b>iets te bieden hebben</b><br/>to have something to offer<br/><i>Deze stad heeft veel te bieden.</i>"]:::expr
    w437["<b>bestaan uit</b><br/>to consist of<br/><i>Het bestaat uit Zuid-Holland, delen van Noord-Holland en Utrecht.</i>"]:::expr
    w438["<b>erbij zitten</b><br/>to be included, be among them<br/><i>Zit mijn naam erbij?</i>"]:::expr
    w439["<b>behoren tot</b><br/>to belong to, be among<br/><i>Nederland behoort tot de rijkste landen.</i>"]:::expr
    w431 ~~~ w438
    w435 ~~~ w439
    w433 -.-|same root| w434
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Pronouns

```mermaid
flowchart TB
    w440["<b>m'n</b><br/>my (spoken)<br/><i>Ik ben m'n sleutels kwijt.</i>"]:::expr
    w441["<b>''t</b><br/>it / the (spoken)<br/><i>Ik vind 't mooi.</i>"]:::expr
    w442["<b>zichzelf</b><br/>himself, herself, themselves<br/><i>Hij kijkt naar zichzelf in de spiegel.</i>"]:::expr
    w443["<b>me / mezelf</b><br/>myself<br/><i>Ik was me. / Ik ken mezelf.</i>"]:::expr
    w444["<b>je / jezelf</b><br/>yourself (also jullie: yourselves)<br/><i>Kijk naar jezelf!</i>"]:::expr
    w445["<b>zich / zichzelf</b><br/>himself, herself, itself, themselves<br/><i>Hij scheert zich. Zij praat over zichzelf.</i>"]:::expr
    w446["<b>u / uzelf</b><br/>yourself (formal)<br/><i>Stelt u zich even voor?</i>"]:::expr
    w447["<b>ons / onszelf</b><br/>ourselves<br/><i>We vermaken ons wel.</i>"]:::expr
    w448["<b>zich ... (reflexive verbs)</b><br/>verbs that always take me / je / zich ...<br/><i>Ik voel me goed. Hij vergist zich.</i>"]:::expr
    w440 ~~~ w444
    w441 ~~~ w446
    w443 ~~~ w447
    w444 ~~~ w448
    w442 -.-|same root| w445
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Where & what

```mermaid
flowchart TB
    w449["<b>nodig hebben</b><br/>to need (a thing)<br/><i>Ik heb een pen nodig.</i>"]:::expr
    w450["<b>staan / liggen / hangen / zitten (where things are)</b><br/>to be (located)<br/><i>Het boek ligt op tafel. De fles staat in de koelkast.</i>"]:::expr
    w451["<b>het enige wat ...</b><br/>the only thing (that) ...<br/><i>Het enige wat ik wil, is slapen.</i>"]:::expr
    w454["<b>prima in orde</b><br/>perfectly fine, all in order<br/><i>Uw papieren zijn prima in orde.</i>"]:::expr
    w455["<b>tientallen</b><br/>dozens, tens<br/><i>Er kwamen tientallen mensen.</i>"]:::expr
    w449 ~~~ w454
    w450 ~~~ w455
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Cause, result & means

```mermaid
flowchart TB
    w456["<b>de aandacht</b><br/>attention<br/><i>Mag ik even jullie aandacht?</i>"]:::noun
    w457["<b>het geheel</b><br/>the whole, entity<br/><i>Het geheel ziet er mooi uit.</i>"]:::noun
    w458["<b>het geval</b><br/>case<br/><i>In dat geval blijf ik thuis.</i>"]:::noun
    w459["<b>de aanleiding</b><br/>reason, cause, occasion<br/><i>Wat was de aanleiding voor de ruzie?</i>"]:::noun
    w460["<b>het verband</b><br/>connection, link; bandage<br/><i>Er is een verband tussen stress en slaap.</i>"]:::noun
    w461["<b>het voordeel</b><br/>advantage<br/><i>Dat is een groot voordeel.</i>"]:::noun
    w462["<b>de manier</b><br/>way, manner<br/><i>Dit is een goede manier.</i>"]:::noun
    w463["<b>de invloed</b><br/>influence<br/><i>Het weer heeft invloed op mijn humeur.</i>"]:::noun
    w464["<b>de gelegenheid</b><br/>occasion, opportunity<br/><i>Dit is een mooie gelegenheid.</i>"]:::noun
    w465["<b>het deel</b><br/>part<br/><i>Een deel van het geld is weg.</i>"]:::noun
    w466["<b>het gevolg</b><br/>consequence, result<br/><i>Het gevolg is dat ik te laat kom.</i>"]:::noun
    w467["<b>de reden</b><br/>reason<br/><i>Wat is de reden?</i>"]:::noun
    w468["<b>de naam</b><br/>name<br/><i>Wat is je naam?</i>"]:::noun
    w469["<b>de beurt</b><br/>turn<br/><i>Jij bent aan de beurt.</i>"]:::noun
    w470["<b>het gat</b><br/>hole; gap<br/><i>Er zit een gat in mijn sok.</i>"]:::noun
    w471["<b>het nadeel</b><br/>disadvantage<br/><i>Het nadeel is dat het duur is.</i>"]:::noun
    w472["<b>de oplossing</b><br/>solution<br/><i>We zoeken een slimme oplossing.</i>"]:::noun
    w473["<b>de toestand</b><br/>situation, condition<br/><i>De toestand van de patiënt is goed.</i>"]:::noun
    w474["<b>de wijze</b><br/>way, manner (formal)<br/><i>Op deze wijze besparen we energie.</i>"]:::noun
    w475["<b>de kracht</b><br/>strength, force<br/><i>Hij heeft veel kracht in zijn armen.</i>"]:::noun
    w476["<b>het middel</b><br/>means, tool; remedy, medicine<br/><i>Taal is een middel om te communiceren.</i>"]:::noun
    w456 ~~~ w460
    w457 ~~~ w463
    w458 ~~~ w465
    w460 ~~~ w466
    w463 ~~~ w468
    w465 ~~~ w469
    w466 ~~~ w470
    w468 ~~~ w473
    w469 ~~~ w475
    w470 ~~~ w476
    w461 <-->|opposite| w471
    w459 <-.->|mix-up!| w467
    w462 ---|similar| w474
    w412["<b>oplossen</b><br/>to solve<br/><small>see: Action verbs</small>"]:::ghost
    w412 -.-|same root| w472
    w464 ---|similar| w459
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Describing words

```mermaid
flowchart TB
    w477["<b>geschikt</b><br/>suitable<br/><i>Dit huis is geschikt voor een gezin.</i>"]:::adj
    w478["<b>eenvoudig</b><br/>simple<br/><i>De vraag is eenvoudig.</i>"]:::adj
    w479["<b>enige</b><br/>some<br/><i>Het duurt enige tijd.</i>"]:::adj
    w480["<b>eigen</b><br/>own<br/><i>Ik heb een eigen kamer.</i>"]:::adj
    w481["<b>druk – drukker</b><br/>busy – busier<br/><i>Vandaag is het drukker dan gisteren.</i>"]:::adj
    w482["<b>bezig</b><br/>busy (doing something)<br/><i>Ik ben bezig met mijn huiswerk.</i>"]:::adj
    w483["<b>vele</b><br/>many<br/><i>Vele mensen kwamen naar het feest.</i>"]:::adj
    w484["<b>verkeerd</b><br/>wrong<br/><i>Ik heb het verkeerde nummer gebeld.</i>"]:::adj
    w485["<b>zulke</b><br/>such<br/><i>Ik heb nog nooit zulke mooie bloemen gezien.</i>"]:::adj
    w486["<b>sommige</b><br/>some<br/><i>Sommige mensen houden van regen.</i>"]:::adj
    w487["<b>noodzakelijk</b><br/>necessary<br/><i>Is dat echt noodzakelijk?</i>"]:::adj
    w488["<b>onmogelijk</b><br/>impossible<br/><i>Dat is onmogelijk!</i>"]:::adj
    w489["<b>redelijk</b><br/>reasonable; fairly<br/><i>De prijs is redelijk.</i>"]:::adj
    w490["<b>apart</b><br/>separate; special, different<br/><i>Kunnen we apart betalen?</i>"]:::adj
    w491["<b>slim</b><br/>smart, clever<br/><i>Dat is een slim idee.</i>"]:::adj
    w492["<b>langdurig</b><br/>long-term, long-lasting<br/><i>Hij is langdurig ziek.</i>"]:::adj
    w493["<b>flink / flink wat</b><br/>considerable; quite a lot<br/><i>Dat kost flink wat geld.</i>"]:::adj
    w494["<b>beter / betere</b><br/>better<br/><i>Dit is een betere oplossing.</i>"]:::adj
    w495["<b>enkele</b><br/>a few, some<br/><i>Enkele mensen waren te laat.</i>"]:::adj
    w496["<b>stevig</b><br/>firm, solid; intense<br/><i>Het werd een stevige discussie.</i>"]:::adj
    w497["<b>dergelijk</b><br/>such, similar<br/><i>Een dergelijk probleem hebben we vaker gezien.</i>"]:::adj
    w498["<b>diep</b><br/>deep<br/><i>Het water is hier diep.</i>"]:::adj
    w477 ~~~ w484
    w480 ~~~ w487
    w483 ~~~ w489
    w484 ~~~ w490
    w487 ~~~ w491
    w489 ~~~ w492
    w490 ~~~ w493
    w491 ~~~ w494
    w492 ~~~ w496
    w493 ~~~ w498
    w481 <-.->|mix-up!| w482
    w479 <-.->|mix-up!| w486
    w486 <-.->|mix-up!| w495
    w485 ---|similar| w497
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Linking & small words (102 words)

### Because & so

```mermaid
flowchart TB
    w516["<b>waardoor</b><br/>as a result of which, whereby<br/><i>Het regende, waardoor ik nat werd.</i>"]:::link
    w527["<b>vandaar</b><br/>that's why, hence<br/><i>Ik was ziek, vandaar.</i>"]:::link
    w529["<b>ondanks het feit dat</b><br/>despite the fact that<br/><i>Ondanks het feit dat het regent, gaan we wandelen.</i>"]:::link
    w530["<b>doordat</b><br/>because (cause)<br/><i>Doordat het regende, kwam ik te laat.</i>"]:::link
    w531["<b>omdat</b><br/>because (reason)<br/><i>Ik blijf thuis omdat ik ziek ben.</i>"]:::link
    w539["<b>immers</b><br/>after all<br/><i>Ik blijf thuis, ik ben immers ziek.</i>"]:::adv
    w595["<b>vanwege</b><br/>because of<br/><i>Vanwege de regen blijf ik thuis.</i>"]:::link
    w516 ~~~ w595
    w530 <-.->|mix-up!| w531
    w517["<b>hoewel</b><br/>although<br/><small>see: But &amp; although</small>"]:::ghost
    w529 ---|similar| w517
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### But & although

```mermaid
flowchart TB
    w499["<b>in tegenstelling tot</b><br/>in contrast to<br/><i>In tegenstelling tot mijn broer drink ik geen koffie.</i>"]:::expr
    w511["<b>aan de andere kant</b><br/>on the other hand<br/><i>Het is duur. Aan de andere kant is het goed.</i>"]:::expr
    w517["<b>hoewel</b><br/>although<br/><i>Hoewel het regent, ga ik wandelen.</i>"]:::link
    w521["<b>echter</b><br/>however<br/><i>Het is echter te laat.</i>"]:::link
    w537["<b>weliswaar</b><br/>admittedly, it's true (that)<br/><i>Het is weliswaar duur, maar wel goed.</i>"]:::link
    w547["<b>toch</b><br/>still, nevertheless; anyway<br/><i>Het regent, maar ik ga toch.</i>"]:::adv
    w592["<b>wel (contrast)</b><br/>do / did (emphasis); but ... (contrast)<br/><i>Ik vond het makkelijk, maar zij had er wel moeite mee.</i>"]:::adv
    w600["<b>in plaats van</b><br/>instead of<br/><i>Ik drink thee in plaats van koffie.</i>"]:::link
    w499 ~~~ w537
    w511 ~~~ w547
    w521 ~~~ w592
    w537 ~~~ w600
    w529["<b>ondanks het feit dat</b><br/>despite the fact that<br/><small>see: Because &amp; so</small>"]:::ghost
    w529 ---|similar| w517
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Order in time

```mermaid
flowchart TB
    w513["<b>nadat</b><br/>after<br/><i>Nadat ik gegeten had, ging ik slapen.</i>"]:::link
    w518["<b>voordat</b><br/>before<br/><i>Voordat ik ga slapen, lees ik een boek.</i>"]:::link
    w519["<b>vervolgens</b><br/>then, after that<br/><i>Eerst eet ik, vervolgens was ik af.</i>"]:::link
    w526["<b>terwijl</b><br/>while; whereas<br/><i>Ik kook terwijl hij leest.</i>"]:::link
    w528["<b>ten slotte</b><br/>finally, lastly<br/><i>Ten slotte wil ik iedereen bedanken.</i>"]:::link
    w538["<b>toen</b><br/>when (one time in the past); then<br/><i>Toen ik klein was, woonde ik in een dorp.</i>"]:::link
    w535["<b>als</b><br/>if; when; as<br/><small>see: Place &amp; other</small>"]:::ghost
    w538 <-.->|mix-up!| w535
    w513 <-->|opposite| w518
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Adding more

```mermaid
flowchart TB
    w503["<b>onder andere</b><br/>among other things<br/><i>Ik spreek onder andere Engels en Duits.</i>"]:::expr
    w512["<b>eveneens</b><br/>also, likewise<br/><i>Mijn zus komt eveneens.</i>"]:::link
    w520["<b>bovendien</b><br/>moreover, besides<br/><i>Het is duur. Bovendien is het ver.</i>"]:::link
    w524["<b>zowel ... als</b><br/>both ... and<br/><i>Ik spreek zowel Engels als Nederlands.</i>"]:::link
    w532["<b>daarbij</b><br/>with it; besides<br/><i>Ik drink thee en eet daarbij een koekje.</i>"]:::link
    w533["<b>enzovoort</b><br/>and so on, etc.<br/><i>appels, peren, enzovoort</i>"]:::link
    w534["<b>zoals</b><br/>like, such as<br/><i>Fruit, zoals appels en peren.</i>"]:::link
    w503 ~~~ w524
    w512 ~~~ w532
    w520 ~~~ w533
    w524 ~~~ w534
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### waar- words

```mermaid
flowchart TB
    w515["<b>waarbij</b><br/>during which, in which<br/><i>Er was een ongeluk, waarbij twee mensen gewond raakten.</i>"]:::link
    w522["<b>waarvan</b><br/>of which, from which<br/><i>Dit is het boek waarvan ik hou.</i>"]:::link
    w523["<b>waarop</b><br/>on which; in which<br/><i>De manier waarop hij praat, is leuk.</i>"]:::link
    w525["<b>waarmee</b><br/>with which<br/><i>Dit is de pen waarmee ik schrijf.</i>"]:::link
    w586["<b>daarmee</b><br/>with that<br/><small>see: er- / daar- words</small>"]:::ghost
    w586 -.-|same root| w525
    w548["<b>ervan</b><br/>of it, from it, about it<br/><small>see: er- / daar- words</small>"]:::ghost
    w522 -.-|same root| w548
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### er- / daar- words

```mermaid
flowchart TB
    w505["<b>een deel daarvan</b><br/>a part of it / of them<br/><i>Ik heb veel boeken. Een deel daarvan is oud.</i>"]:::expr
    w509["<b>er + number / amount</b><br/>of them (with a number, no noun)<br/><i>Hoeveel kinderen heb je? Ik heb er twee.</i>"]:::expr
    w514["<b>hieraan</b><br/>to this, on this<br/><i>Denk hieraan!</i>"]:::link
    w548["<b>ervan</b><br/>of it, from it, about it<br/><i>Ik hou ervan.</i>"]:::adv
    w556["<b>daar ... op</b><br/>on that, for that<br/><i>Daar wacht ik al lang op.</i>"]:::adv
    w559["<b>erin</b><br/>in it<br/><i>Er zit suiker in. / Doe het erin.</i>"]:::adv
    w581["<b>ervoor</b><br/>for it<br/><i>Ik heb geen tijd ervoor.</i>"]:::adv
    w583["<b>daarover</b><br/>about that<br/><i>Daarover wil ik met je praten.</i>"]:::adv
    w584["<b>ernaartoe</b><br/>(to) there<br/><i>Het feest is in Delft. Ga je ernaartoe?</i>"]:::adv
    w585["<b>erop</b><br/>on it<br/><i>Er staat mijn naam op.</i>"]:::adv
    w586["<b>daarmee</b><br/>with that<br/><i>Daarmee ben ik klaar.</i>"]:::adv
    w590["<b>erdoor</b><br/>through it; because of it<br/><i>Ik ben erdoor verrast.</i>"]:::adv
    w591["<b>daarvoor</b><br/>for that; before that<br/><i>Daarvoor heb ik geen tijd.</i>"]:::adv
    w593["<b>eraan</b><br/>on it, to it, of it<br/><i>Ik denk eraan.</i>"]:::adv
    w505 ~~~ w556
    w509 ~~~ w559
    w514 ~~~ w583
    w556 ~~~ w584
    w559 ~~~ w585
    w583 ~~~ w590
    w584 ~~~ w593
    w581 -.-|same root| w591
    w525["<b>waarmee</b><br/>with which<br/><small>see: waar- words</small>"]:::ghost
    w586 -.-|same root| w525
    w522["<b>waarvan</b><br/>of which, from which<br/><small>see: waar- words</small>"]:::ghost
    w522 -.-|same root| w548
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### How much

```mermaid
flowchart TB
    w504["<b>maar weinig</b><br/>only a few, only a little<br/><i>Ik heb maar weinig tijd.</i>"]:::expr
    w549["<b>vooral</b><br/>especially, mainly<br/><i>Ik eet vooral groente.</i>"]:::adv
    w541["<b>slechts</b><br/>only<br/><i>Ik heb slechts tien euro.</i>"]:::adv
    w551["<b>vrijwel</b><br/>almost, virtually<br/><i>Het werk is vrijwel klaar.</i>"]:::adv
    w553["<b>echt</b><br/>real; really<br/><i>Is dat echt waar?</i>"]:::adv
    w554["<b>erg</b><br/>very; bad<br/><i>Het is erg koud.</i>"]:::adv
    w555["<b>heel</b><br/>very; whole<br/><i>Het is heel mooi.</i>"]:::adv
    w558["<b>nauwelijks</b><br/>hardly, barely<br/><i>Ik heb nauwelijks geslapen.</i>"]:::adv
    w561["<b>zeer</b><br/>very<br/><i>Het is zeer belangrijk.</i>"]:::adv
    w562["<b>volledig</b><br/>completely, full<br/><i>Het huis is volledig nieuw.</i>"]:::adv
    w563["<b>uitgebreid</b><br/>extensive(ly), in detail<br/><i>We hebben uitgebreid gegeten.</i>"]:::adv
    w564["<b>helemaal</b><br/>completely, totally<br/><i>Ik ben het helemaal vergeten.</i>"]:::adv
    w565["<b>tenminste</b><br/>at least<br/><i>Het regent niet, tenminste nu niet.</i>"]:::adv
    w568["<b>zowat</b><br/>about, almost<br/><i>Het is zowat tien uur.</i>"]:::adv
    w570["<b>behoorlijk</b><br/>quite, fairly; decent<br/><i>Het is behoorlijk koud.</i>"]:::adv
    w572["<b>voldoende</b><br/>enough, sufficient<br/><i>We hebben voldoende tijd.</i>"]:::adv
    w573["<b>nogal</b><br/>quite, rather<br/><i>Het is nogal duur.</i>"]:::adv
    w575["<b>werkelijk</b><br/>really, truly<br/><i>Het is werkelijk prachtig.</i>"]:::adv
    w577["<b>zelfs</b><br/>even<br/><i>Zelfs mijn oma heeft een smartphone.</i>"]:::adv
    w579["<b>even</b><br/>just, for a moment<br/><i>Wacht even!</i>"]:::adv
    w549 ~~~ w558
    w551 ~~~ w563
    w553 ~~~ w565
    w558 ~~~ w568
    w563 ~~~ w572
    w565 ~~~ w575
    w568 ~~~ w577
    w572 ~~~ w579
    w554 ---|similar| w555
    w555 ---|similar| w561
    w504 ---|similar| w541
    w564 ---|similar| w562
    w573 ---|similar| w570
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Attitude & certainty

```mermaid
flowchart TB
    w501["<b>nu eenmaal</b><br/>simply, just (that's how it is)<br/><i>Zo is het nu eenmaal.</i>"]:::expr
    w540["<b>wellicht</b><br/>perhaps<br/><i>Wellicht komt hij morgen.</i>"]:::adv
    w544["<b>uiteraard</b><br/>of course<br/><i>Uiteraard help ik je.</i>"]:::adv
    w545["<b>vast</b><br/>surely, probably; fixed<br/><i>Hij is vast moe.</i>"]:::adv
    w546["<b>terecht</b><br/>rightly, justified<br/><i>Ze is terecht boos.</i>"]:::adv
    w550["<b>waarschijnlijk</b><br/>probably<br/><i>Hij komt waarschijnlijk morgen.</i>"]:::adv
    w552["<b>eigenlijk</b><br/>actually<br/><i>Eigenlijk heb ik geen tijd.</i>"]:::adv
    w560["<b>toevallig</b><br/>by chance, coincidentally<br/><i>Ik zag hem toevallig in de winkel.</i>"]:::adv
    w566["<b>zelf</b><br/>myself / yourself ... (for emphasis)<br/><i>Ik zelf vind het goed.</i>"]:::adv
    w567["<b>maar</b><br/>but; only; go ahead (friendly)<br/><i>Ik wil komen, maar ik heb geen tijd.</i>"]:::adv
    w569["<b>trouwens</b><br/>by the way<br/><i>Trouwens, heb je mijn sleutels gezien?</i>"]:::adv
    w571["<b>gewoon</b><br/>just, simply; normal<br/><i>Doe gewoon normaal.</i>"]:::adv
    w574["<b>juist</b><br/>actually, on the contrary; correct, exactly<br/><i>Ik ben niet moe, ik ben juist blij.</i>"]:::adv
    w576["<b>inderdaad</b><br/>indeed, that's right<br/><i>Ja, dat klopt inderdaad.</i>"]:::adv
    w578["<b>helaas</b><br/>unfortunately<br/><i>Helaas kan ik niet komen.</i>"]:::adv
    w582["<b>overigens</b><br/>by the way, incidentally<br/><i>Overigens, de winkel is morgen dicht.</i>"]:::adv
    w587["<b>blijkbaar</b><br/>apparently<br/><i>Hij is blijkbaar ziek.</i>"]:::adv
    w501 ~~~ w546
    w544 ~~~ w552
    w545 ~~~ w560
    w546 ~~~ w566
    w552 ~~~ w567
    w560 ~~~ w571
    w566 ~~~ w574
    w567 ~~~ w576
    w571 ~~~ w578
    w574 ~~~ w587
    w569 ---|similar| w582
    w540 ---|similar| w550
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### People & groups

```mermaid
flowchart TB
    w500["<b>onder hen</b><br/>among them<br/><i>Er waren tien mensen, onder hen twee kinderen.</i>"]:::expr
    w502["<b>in het algemeen</b><br/>in general, generally<br/><i>In het algemeen slaap ik goed.</i>"]:::expr
    w506["<b>degene die</b><br/>the one who<br/><i>Degene die het laatst gaat, doet het licht uit.</i>"]:::expr
    w507["<b>hen / hun</b><br/>them / their<br/><i>Ik zie hen morgen. Dat is hun huis.</i>"]:::expr
    w508["<b>hem</b><br/>him; it (for de-words)<br/><i>Waar is mijn pen? Ik zie hem niet.</i>"]:::expr
    w510["<b>over het algemeen</b><br/>in general, generally<br/><i>Over het algemeen ben ik tevreden.</i>"]:::expr
    w557["<b>allebei</b><br/>both<br/><i>We gaan allebei.</i>"]:::adv
    w500 ~~~ w508
    w506 ~~~ w557
    w502 ---|similar| w510
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Place & other

```mermaid
flowchart TB
    w535["<b>als</b><br/>if; when; as<br/><i>Als het regent, blijf ik thuis.</i>"]:::link
    w536["<b>alsof</b><br/>as if<br/><i>Hij doet alsof hij slaapt.</i>"]:::link
    w542["<b>zomaar</b><br/>just like that, for no reason<br/><i>Hij ging zomaar weg.</i>"]:::adv
    w543["<b>ergens</b><br/>somewhere<br/><i>Mijn sleutels liggen ergens in huis.</i>"]:::adv
    w580["<b>nergens</b><br/>nowhere<br/><i>Ik kan mijn sleutels nergens vinden.</i>"]:::adv
    w588["<b>niks</b><br/>nothing<br/><i>Ik heb niks gezien.</i>"]:::adv
    w589["<b>oorspronkelijk</b><br/>originally; original<br/><i>Oorspronkelijk kom ik uit Utrecht.</i>"]:::adv
    w594["<b>volgens</b><br/>according to<br/><i>Volgens mij is het waar.</i>"]:::link
    w596["<b>naast</b><br/>next to; besides<br/><i>De bakker is naast de bank.</i>"]:::link
    w597["<b>behalve</b><br/>except<br/><i>Iedereen komt, behalve Tom.</i>"]:::link
    w598["<b>rond</b><br/>around; round<br/><i>We fietsen rond het meer.</i>"]:::link
    w599["<b>bij (situation)</b><br/>in case of, with, when there is<br/><i>Bij regen blijven we binnen.</i>"]:::link
    w542 ~~~ w594
    w588 ~~~ w596
    w589 ~~~ w597
    w594 ~~~ w598
    w596 ~~~ w599
    w538["<b>toen</b><br/>when (one time in the past); then<br/><small>see: Order in time</small>"]:::ghost
    w538 <-.->|mix-up!| w535
    w543 <-->|opposite| w580
    w535 -.-|same root| w536
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

## Sentence patterns (35 words)

### er + number / er bij

```mermaid
flowchart TB
    w605["<b>Maar die zijn er nauwelijks, of ze zijn te duur.</b><br/>But there are hardly any (of those), or they are too expensive.<br/><i>Banen? Die zijn er genoeg.</i>"]:::sent
    w606["<b>Zit jouw taal er ook bij?</b><br/>Is your language also among them (included)?<br/><i>Zit er ook koffie bij?</i>"]:::sent
    w614["<b>Er zijn immers maar weinig regels.</b><br/>After all, there are only a few rules.<br/><i>Het is immers maar een spel.</i>"]:::sent
    w625["<b>Er zit zelfs een recept bij.</b><br/>There's even a recipe included.<br/><i>Er zit een gratis tas bij.</i>"]:::sent
    w632["<b>Hier komen er een paar!</b><br/>Here are a few (of them)!<br/><i>Wil je appels? Hier zijn er twee.</i>"]:::sent
    w635["<b>Sommige cursisten hadden daar wel moeite mee.</b><br/>Some students did have trouble with that.<br/><i>Daar heb ik geen moeite mee.</i>"]:::sent
    w605 ~~~ w625
    w606 ~~~ w632
    w614 ~~~ w635
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### zelf & emphasis

```mermaid
flowchart TB
    w608["<b>Ik zelf vind de stranden 't mooiste.</b><br/>I personally find the beaches the most beautiful.<br/><i>Ik vind pizza het lekkerste.</i>"]:::sent
    w610["<b>... en ga het zelf ooit ook zo doen.</b><br/>... and (I) am going to do it like that myself someday too.<br/><i>Ik vond het leuk en ga het volgend jaar weer doen.</i>"]:::sent
    w611["<b>Ik zou zelf nooit trouwen.</b><br/>I myself would never get married.<br/><i>Ik zou zelf nooit in een grote stad wonen.</i>"]:::sent
    w619["<b>Sommige Nederlanders verlaten Nederland juist.</b><br/>Some Dutch people actually leave the Netherlands (instead).<br/><i>Veel mensen komen naar de stad, maar sommigen gaan juist weg.</i>"]:::sent
    w608 ~~~ w619
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Helper verbs & future

```mermaid
flowchart TB
    w601["<b>het is ... om ... te + infinitive</b><br/>it is ... to ...<br/><i>Het is leuk om Nederlands te leren.</i>"]:::expr
    w612["<b>Het is voor de kinderen toch veel leuker om een jonge vader en moeder te hebben?</b><br/>It's much nicer for the children to have a young father and mother, isn't it?<br/><i>Het is toch veel makkelijker om met de fiets te gaan?</i>"]:::sent
    w623["<b>Dat wil / zal / ga / kan / moet / mag / zou ... ik doen.</b><br/>I want to / will / am going to / can / must / may / would ... do that.<br/><i>Dat kan ik morgen doen.</i>"]:::sent
    w628["<b>Het enige wat ik kom doen is mijn verhuizing laten registreren!</b><br/>The only thing I've come for is to have my move registered!<br/><i>Het enige wat ik kom doen is een pakket ophalen.</i>"]:::sent
    w634["<b>Toen de cursus begon, dacht ik dat Nederlands leren moeilijk zou zijn.</b><br/>When the course started, I thought that learning Dutch would be difficult.<br/><i>Ik dacht dat het zou regenen.</i>"]:::sent
    w601 ~~~ w628
    w612 ~~~ w634
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Time & if-clauses

```mermaid
flowchart TB
    w618["<b>Die groei van de bevolking gaat nu nog steeds door, vooral in de grote steden.</b><br/>That population growth is still continuing now, especially in the big cities.<br/><i>De regen gaat de hele dag door.</i>"]:::sent
    w620["<b>Aan het begin van de les gaat Alex staan.</b><br/>At the beginning of the lesson, Alex stands up.<br/><i>Na het eten gaat opa op de bank liggen.</i>"]:::sent
    w621["<b>En toch ben ik er nog nooit geweest.</b><br/>And yet I have never been there.<br/><i>Het is dichtbij, en toch ga ik er nooit heen.</i>"]:::sent
    w622["<b>Dat is belangrijk bij koorts.</b><br/>That is important when you have a fever.<br/><i>Bij brand moet je 112 bellen.</i>"]:::sent
    w631["<b>Als je contant geld op zondag op was, had je een groot probleem.</b><br/>If your cash ran out on a Sunday, you had a big problem.<br/><i>Als het regent, blijf ik thuis.</i>"]:::sent
    w618 ~~~ w622
    w620 ~~~ w631
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Formal / written style

```mermaid
flowchart TB
    w604["<b>Het logische gevolg hiervan is dat er veel werk is.</b><br/>The logical consequence of this is that there is a lot of work.<br/><i>Ik denk dat er geen melk is.</i>"]:::sent
    w615["<b>Ondanks het feit dat er slechts tien cijfers zijn.</b><br/>Despite the fact that there are only ten digits.<br/><i>Ik weet dat er slechts drie plekken zijn.</i>"]:::sent
    w616["<b>Beseft u wel dat we bij elke tekst zowat 50 nieuwe woorden moeten leren?</b><br/>Do you realize that we have to learn about 50 new words with every text?<br/><i>Weet je wel dat we morgen moeten werken?</i>"]:::sent
    w617["<b>In figuur 1 zie je dat de bevolking de afgelopen 70 jaar nogal gegroeid is.</b><br/>In figure 1 you can see that the population has grown quite a lot over the past 70 years.<br/><i>Ik zie dat de prijzen gestegen zijn.</i>"]:::sent
    w629["<b>Soms verliest de Kamer het vertrouwen in de minister en verplicht hem of haar om als minister te stoppen.</b><br/>Sometimes parliament loses confidence in the minister and forces him or her to step down.<br/><i>De baas verplicht hem om te stoppen.</i>"]:::sent
    w630["<b>Op deze wijze is het bestuur van het land georganiseerd.</b><br/>This is how the government of the country is organized.<br/><i>Op deze manier is de school georganiseerd.</i>"]:::sent
    w604 ~~~ w617
    w615 ~~~ w629
    w616 ~~~ w630
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```

### Everyday speech

```mermaid
flowchart TB
    w602["<b>Heb je nog hobby's die we niet genoemd hebben?</b><br/>Do you have any other hobbies that we haven't mentioned?<br/><i>Is er nog iets dat je niet gezegd hebt?</i>"]:::sent
    w603["<b>Ga maar eens naar de Keukenhof.</b><br/>Why don't you go to the Keukenhof sometime.<br/><i>Probeer het maar eens.</i>"]:::sent
    w607["<b>O, daar ben ik erg blij mee. Bedankt!</b><br/>Oh, I'm very happy with that. Thanks!<br/><i>Daar ben ik het mee eens.</i>"]:::sent
    w609["<b>De ambtenaar vertelde hoe het paar elkaar had ontmoet.</b><br/>The registrar told how the couple had met.<br/><i>Weet je hoe laat de trein vertrekt?</i>"]:::sent
    w613["<b>We hebben het gehad over Nederland.</b><br/>We talked about the Netherlands.<br/><i>We hebben het gehad over het weer.</i>"]:::sent
    w624["<b>Voor sommige scholen moet je je kind al inschrijven als ze baby zijn.</b><br/>For some schools you have to register your child when they are still a baby.<br/><i>Je moet je fiets op slot zetten.</i>"]:::sent
    w626["<b>Ik loop wel even met u mee.</b><br/>I'll just walk with you (to show you the way).<br/><i>Ik help je wel even.</i>"]:::sent
    w627["<b>Aan de muur hangt de kaart van Nederland.</b><br/>On the wall hangs the map of the Netherlands.<br/><i>Op tafel staat een vaas.</i>"]:::sent
    w633["<b>Weet je waar ze ook vroeg mee is?</b><br/>Do you know what else she is early with?<br/><i>Weet je waar hij over praat?</i>"]:::sent
    w602 ~~~ w609
    w603 ~~~ w613
    w607 ~~~ w624
    w609 ~~~ w626
    w613 ~~~ w627
    w624 ~~~ w633
    classDef verb fill:#dbeafe,stroke:#2563eb,color:#0b1b3a
    classDef noun fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef adj fill:#ffedd5,stroke:#ea580c,color:#3b1503
    classDef adv fill:#f3e8ff,stroke:#9333ea,color:#2e0a4a
    classDef expr fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef link fill:#fce7f3,stroke:#db2777,color:#4a0a26
    classDef sent fill:#fef9c3,stroke:#ca8a04,color:#3a2a02
    classDef ghost fill:#ffffff,stroke:#9ca3af,stroke-dasharray:4 3,color:#4b5563
```
