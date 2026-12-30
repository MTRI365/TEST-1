// Fertige Vokabelpakete, Englisch → Deutsch.
// Eine Zeile: Wort | Übersetzung | Notiz (freiwillig)
// Neues Paket: einfach einen weiteren Block in die Liste setzen.

const lesen = (text) => text.trim().split("\n").map((zeile) => {
  const [wort, uebersetzung, notiz = ""] = zeile.split("|").map((t) => t.trim());
  return { wort, uebersetzung, notiz };
});

export const PAKETE = [
  {
    id: "biotech", titel: "Biotechnologie", symbol: "🧬",
    beschreibung: "Labor, Produktion und Qualität",
    woerter: lesen(`
      cell culture | die Zellkultur
      cell line | die Zelllinie
      strain | der Stamm | bacterial strain = Bakterienstamm
      yeast | die Hefe
      enzyme | das Enzym
      protein | das Protein
      antibody | der Antikörper
      antigen | das Antigen
      virus | das Virus
      vaccine | der Impfstoff
      gene | das Gen
      gene expression | die Genexpression
      host cell | die Wirtszelle
      growth medium | das Nährmedium
      nutrient | der Nährstoff
      bioreactor | der Bioreaktor
      fermentation | die Fermentation
      to inoculate | beimpfen | to inoculate a culture
      to incubate | inkubieren
      incubator | der Brutschrank
      to harvest | ernten | to harvest the cells
      yield | die Ausbeute | We need to increase the yield.
      batch | die Charge
      upstream processing | die Kultivierung | Upstream: von der Zellkultur bis zur Ernte
      downstream processing | die Aufarbeitung | Downstream: Reinigung nach der Ernte
      purification | die Aufreinigung
      filtration | die Filtration
      centrifuge | die Zentrifuge
      to dilute | verdünnen
      buffer solution | die Pufferlösung
      sample | die Probe
      assay | der Test, das Nachweisverfahren
      shelf life | die Haltbarkeit
      freeze-drying | die Gefriertrocknung
      fill and finish | die Abfüllung und Endverpackung
      vial | das Fläschchen, die Durchstechflasche
      syringe | die Spritze
      sterile | steril
      cleanroom | der Reinraum
      gowning | das Einkleiden | gowning procedure
      airlock | die Schleuse
      contamination | die Verunreinigung
      microbial load | die Keimbelastung
      disinfectant | das Desinfektionsmittel
      water for injection | das Wasser für Injektionszwecke | WFI
      single-use bag | der Einwegbeutel
      to scale up | hochskalieren | to scale up the process
      equipment qualification | die Gerätequalifizierung
      process validation | die Prozessvalidierung
      deviation | die Abweichung
      corrective action | die Korrekturmaßnahme | CAPA = corrective and preventive action
      root cause | die Grundursache
      batch record | das Chargenprotokoll
      batch release | die Chargenfreigabe
      side effect | die Nebenwirkung
      clinical trial | die klinische Studie
      dose | die Dosis
      approval | die Zulassung | marketing approval`),
  },
  {
    id: "unregelmaessig", titel: "Unregelmäßige Verben", symbol: "🔁",
    beschreibung: "Mit allen drei Formen auf der Rückseite",
    woerter: lesen(`
      begin | beginnen | begin – began – begun
      break | brechen, kaputt machen | break – broke – broken
      bring | bringen, mitbringen | bring – brought – brought
      build | bauen | build – built – built
      buy | kaufen | buy – bought – bought
      catch | fangen | catch – caught – caught
      choose | wählen, aussuchen | choose – chose – chosen
      draw | zeichnen | draw – drew – drawn
      drink | trinken | drink – drank – drunk
      drive | fahren | drive – drove – driven
      eat | essen | eat – ate – eaten
      fall | fallen | fall – fell – fallen
      feel | fühlen | feel – felt – felt
      fight | kämpfen | fight – fought – fought
      find | finden | find – found – found
      fly | fliegen | fly – flew – flown
      forget | vergessen | forget – forgot – forgotten
      forgive | verzeihen | forgive – forgave – forgiven
      freeze | gefrieren | freeze – froze – frozen
      give | geben | give – gave – given
      grow | wachsen | grow – grew – grown
      hide | verstecken | hide – hid – hidden
      hold | halten | hold – held – held
      keep | behalten | keep – kept – kept
      know | wissen, kennen | know – knew – known
      lead | führen | lead – led – led
      leave | verlassen | leave – left – left
      lend | verleihen | lend – lent – lent
      lose | verlieren | lose – lost – lost
      mean | bedeuten | mean – meant – meant
      meet | treffen | meet – met – met
      pay | bezahlen | pay – paid – paid
      read | lesen | read – read – read
      ride | reiten | ride – rode – ridden
      rise | steigen, aufgehen | rise – rose – risen
      run | rennen | run – ran – run
      sell | verkaufen | sell – sold – sold
      shake | schütteln | shake – shook – shaken
      sing | singen | sing – sang – sung
      sleep | schlafen | sleep – slept – slept
      speak | sprechen | speak – spoke – spoken
      spend | ausgeben, verbringen | spend – spent – spent
      steal | stehlen | steal – stole – stolen
      swim | schwimmen | swim – swam – swum
      take | nehmen | take – took – taken
      teach | unterrichten | teach – taught – taught
      think | denken | think – thought – thought
      throw | werfen | throw – threw – thrown
      understand | verstehen | understand – understood – understood
      write | schreiben | write – wrote – written`),
  },
  {
    id: "phrasal", titel: "Phrasal Verbs", symbol: "🧩",
    beschreibung: "Verben, die mit einem kleinen Wort ihre Bedeutung ändern",
    woerter: lesen(`
      break down | eine Panne haben | The car broke down.
      bring up | zur Sprache bringen | She brought up the budget.
      call off | absagen | They called off the meeting.
      carry on | weitermachen | Please carry on.
      carry out | durchführen | We carried out a test.
      come across | zufällig finden | I came across an old photo.
      come up with | sich ausdenken | He came up with a plan.
      cut down on | reduzieren | I cut down on sugar.
      figure out | herausfinden | I can't figure it out.
      fill in | ausfüllen | Fill in this form.
      find out | erfahren | I found out yesterday.
      get along | sich gut verstehen | We get along well.
      get over | hinwegkommen über | She got over the flu.
      give up | aufgeben | Don't give up!
      go through | durchmachen | He went through a lot.
      hang out | Zeit verbringen | We hung out at the park.
      hold on | warten | Hold on a second.
      look after | sich kümmern um | She looks after her brother.
      look for | suchen | I'm looking for my keys.
      look forward to | sich freuen auf | I look forward to seeing you.
      make up | erfinden | He made up a story.
      pick up | abholen | I'll pick you up at six.
      point out | hinweisen auf | She pointed out a mistake.
      put off | verschieben | Don't put it off.
      put up with | sich gefallen lassen | I won't put up with it.
      run into | zufällig treffen | I ran into Tom.
      run out of | nicht mehr haben | We ran out of milk.
      set up | einrichten | We set up a new system.
      show up | auftauchen | He didn't show up.
      sort out | klären | I'll sort it out.
      take over | übernehmen | She took over the project.
      turn down | ablehnen | He turned down the offer.
      turn out | sich herausstellen | It turned out well.
      work out | trainieren | I work out twice a week.`),
  },
];
