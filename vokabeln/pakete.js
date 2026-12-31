// Fertige Vokabelpakete, Englisch → Deutsch.
// Eine Zeile: Wort | Übersetzung | Erklärung auf Englisch | Beispiel oder Notiz
// Neues Paket: einfach einen weiteren Block in die Liste setzen.

const lesen = (text) => text.trim().split("\n").map((zeile) => {
  const [wort, uebersetzung, erklaerung = "", notiz = ""] = zeile.split("|").map((t) => t.trim());
  return { wort, uebersetzung, erklaerung, notiz };
});

export const PAKETE = [
  {
    id: "meetings", titel: "Besprechungen", symbol: "🤝",
    beschreibung: "Mitreden, nachhaken und verhandeln",
    woerter: lesen(`
      agenda | die Tagesordnung | a list of things to talk about in a meeting | What's on the agenda today?
      minutes | das Protokoll | written notes of what was said and decided | Who is taking the minutes?
      to chair | leiten | to be the person in charge of a meeting | Anna will chair the meeting.
      to push back | sich wehren, widersprechen | to say politely that you do not agree with a request | We pushed back on the deadline.
      to table | vertagen | in American English, to leave a topic for later | Let's table this until Friday. Achtung: In Großbritannien heißt es „zur Diskussion stellen“.
      to follow up | nachfassen | to ask or do something more about it later | I'll follow up by email.
      to touch base | sich kurz abstimmen | to talk for a moment to share news | Let's touch base on Monday.
      to be on the same page | sich einig sein | to understand something in the same way | I want us to be on the same page.
      to get to the point | zur Sache kommen | to say the important thing without a long introduction | Please get to the point.
      to elaborate | näher ausführen | to give more details about something you said | Could you elaborate on that?
      to clarify | klarstellen | to make something easier to understand | Let me clarify one thing.
      to wrap up | zum Ende kommen | to finish an activity | Let's wrap up in five minutes.
      takeaway | die wichtigste Erkenntnis | the main idea you should remember | The key takeaway is simple.
      action item | die offene Aufgabe | a task that someone must do after a meeting | We have three action items.
      to bring forward | vorverlegen | to move something to an earlier time | Can we bring the call forward?
      to postpone | verschieben | to move something to a later time | The review was postponed.
      to reach an agreement | sich einigen | to decide something together after talking | We reached an agreement at last.
      to compromise | einen Kompromiss eingehen | to accept less than you wanted so that both sides agree | Both sides had to compromise.
      common ground | die gemeinsame Basis | ideas or interests that both sides share | Let's look for common ground.
      leverage | das Druckmittel | something that gives you power over the other side | A second offer gives us leverage.
      deal-breaker | das Ausschlusskriterium | a problem so big that you say no to everything | The price is a deal-breaker.
      win-win | für beide Seiten gut | good for everyone who takes part | It's a win-win solution.
      to meet halfway | sich entgegenkommen | to give up part of what you want if the other side does too | Can you meet us halfway?
      bottom line | das Fazit, das Entscheidende | the most important fact in the end | The bottom line is: we need more time.
      concern | das Bedenken | a worry about something | I have one concern.
      objection | der Einwand | a reason why someone is against an idea | Are there any objections?
      to address | ansprechen, angehen | to start dealing with a problem | We must address this issue.
      to sign off on | freigeben | to say officially that something is approved | She signed off on the plan.
      on short notice | kurzfristig | with very little warning | Thanks for coming on short notice.
      to keep in the loop | auf dem Laufenden halten | to continue giving someone the latest news | Please keep me in the loop.`),
  },
  {
    id: "projekte", titel: "Projekte und Kosten", symbol: "📊",
    beschreibung: "Budget, Angebote, Termine und Risiken",
    woerter: lesen(`
      cost estimate | die Kostenschätzung | a careful guess of how much something will cost | We need a cost estimate by May.
      budget | das Budget | the amount of money you plan to spend | The project is within budget.
      capital expenditure | die Investitionsausgaben | money spent on buildings and machines that last for years | CAPEX = capital expenditure
      operating costs | die Betriebskosten | money you need every day to keep something running | Lower energy use cuts operating costs.
      quote | das Angebot | a price that a company offers for a job | We asked for three quotes.
      bid | das Gebot, das Angebot | an offer to do a job for a certain price | The lowest bid won.
      tender | die Ausschreibung | an official invitation to companies to offer a price | The tender closes on Friday.
      supplier | der Lieferant | a company that sells goods to another company | We changed our supplier.
      contractor | der Auftragnehmer | a company you pay to do building or technical work | The contractor starts in June.
      purchase order | die Bestellung | a document that officially asks a seller to deliver | Please send the purchase order.
      invoice | die Rechnung | a document that says how much you must pay | The invoice is due in 30 days.
      contingency | die Reserve für Unvorhergesehenes | extra money kept for problems you cannot predict | We added ten percent contingency.
      allowance | der Pauschalansatz | money planned for items that are known but not yet defined | The estimate includes an allowance for piping details.
      escalation | die Preissteigerung | the rise of prices over the time of a project | Escalation was three percent a year.
      cost overrun | die Kostenüberschreitung | when a project costs more than planned | The cost overrun was huge.
      savings | die Einsparungen | money you did not have to spend | The new design brings real savings.
      scope | der Umfang | everything that belongs to a project | That is out of scope.
      scope creep | die schleichende Ausweitung | when a project slowly gets bigger without a decision | Scope creep ruined the schedule.
      benchmark | der Vergleichswert | a known value you use to compare others | We used a benchmark from last year.
      schedule | der Terminplan | a plan that shows when things will happen | We are ahead of schedule.
      milestone | der Meilenstein | an important point in a project | We reached the first milestone.
      deadline | die Frist | the last day or time to finish something | The deadline is tomorrow.
      delay | die Verzögerung | when something happens later than planned | The delay cost us two weeks.
      lead time | die Lieferzeit | the time between ordering something and getting it | The lead time is six months.
      critical path | der kritische Pfad | the chain of tasks that decides when a project ends | This task is on the critical path.
      deliverable | das Arbeitsergebnis | something you must hand over as part of a project | The report is a key deliverable.
      stakeholder | der Beteiligte | a person who has an interest in a project | We informed all stakeholders.
      risk assessment | die Risikobewertung | a study of what could go wrong | We updated the risk assessment.
      to mitigate | abmildern | to make a bad effect smaller | How can we mitigate the risk?
      trade-off | die Abwägung | giving up one good thing to get another | It's a trade-off between cost and speed.
      feasibility study | die Machbarkeitsstudie | a check of whether a plan can really work | The feasibility study took a month.
      change order | der Nachtrag | an official change to a contract after work has begun | The change order added new costs.
      to approve | genehmigen | to say officially yes to something | The board approved the budget.
      return on investment | die Kapitalrendite | how much money you get back compared with what you spent | ROI = return on investment`),
  },
  {
    id: "anlagen", titel: "Anlagenbau und Qualität", symbol: "🏭",
    beschreibung: "Planen, bauen, prüfen und instand halten",
    woerter: lesen(`
      facility | die Anlage, das Gebäude | a building or place made for a special purpose | The new facility opens in spring.
      utilities | die Versorgungsmedien | services such as water, steam, gas and electricity | The utilities are in the basement.
      layout | die Anordnung | the way rooms or machines are arranged | We changed the layout of the lab.
      blueprint | der Bauplan | a detailed drawing used to build something | The blueprint shows every door.
      specification | die Spezifikation | an exact description of what something must be like | The pump does not meet the specification.
      user requirements | die Nutzeranforderungen | a list of what the people using it need | URS = user requirements specification
      commissioning | die Inbetriebnahme | testing new equipment and starting it for the first time | Commissioning starts next week.
      installation | der Einbau | putting equipment in its place and connecting it | The installation took two days.
      to calibrate | kalibrieren | to check a measuring tool against a known value and correct it | We calibrate the scales every month.
      maintenance | die Wartung | regular work that keeps a machine in good condition | The line is down for maintenance.
      preventive | vorbeugend | done to stop a problem before it happens | Preventive work saves money.
      spare part | das Ersatzteil | a new piece that replaces a broken one | We keep spare parts in stock.
      downtime | die Ausfallzeit | time when a machine is not working | We had four hours of downtime.
      shutdown | die Abschaltung | when a plant is stopped, often for planned work | The summer shutdown lasts two weeks.
      piping | die Rohrleitungen | the system of tubes that carries liquids or gases | The piping is made of steel.
      valve | das Ventil | a part that opens and closes to control a flow | Close the valve first.
      pump | die Pumpe | a machine that moves liquid from one place to another | The pump makes a strange noise.
      vessel | der Behälter | a large container for liquids | The vessel holds 500 litres.
      stainless steel | der Edelstahl | a metal that does not rust | The tank is made of stainless steel.
      gasket | die Dichtung | a soft ring between two parts that stops leaks | Replace the gasket every year.
      leak | das Leck | a hole where liquid or gas escapes | We found a leak in the pipe.
      pressure | der Druck | the force with which something pushes | The pressure is too high.
      airflow | der Luftstrom | the movement of air through a room or machine | The airflow keeps particles away.
      boiler | der Kessel | a machine that heats water or makes steam | The boiler needs a new burner.
      chiller | die Kältemaschine | a machine that cools water for a building or process | The chiller runs day and night.
      inspection | die Prüfung, die Inspektion | a careful look to check that all is as it should be | The inspection found no problems.
      audit | das Audit | an official check of how a company works | We passed the audit.
      compliance | die Einhaltung der Vorschriften | following the rules and laws | Compliance is everyone's job.
      quality assurance | die Qualitätssicherung | the work of making sure that products are always good | Quality assurance must sign first.
      non-conformance | die Nichtkonformität | when something does not meet a rule or standard | We reported a non-conformance.
      standard operating procedure | die Standardarbeitsanweisung | written steps that show how to do a task the same way each time | SOP = standard operating procedure
      change control | die Änderungskontrolle | the official way to plan, check and approve a change | This needs a change control.
      traceability | die Rückverfolgbarkeit | being able to follow a product back to where it came from | Labels give us full traceability.
      hazard | die Gefahr | something that could hurt you | Wet floors are a hazard.`),
  },
  {
    id: "freunde", titel: "Falsche Freunde", symbol: "🎭",
    beschreibung: "Klingen deutsch, heißen aber etwas anderes",
    woerter: lesen(`
      eventually | schließlich | in the end, after a long time | Nicht „eventuell“ (possibly). Eventually, the train came.
      actually | eigentlich, tatsächlich | in fact, really | Nicht „aktuell“ (current). Actually, I live here.
      become | werden | to start to be something | Nicht „bekommen“ (get). She became a doctor.
      gift | das Geschenk | something you give to someone, for example on a birthday | Nicht „Gift“ (poison). Thank you for the gift.
      chef | der Koch | a person whose job is to cook in a restaurant | Nicht „Chef“ (boss). The chef made the soup.
      sensible | vernünftig | showing good judgement, practical | Nicht „sensibel“ (sensitive). That's a sensible idea.
      sympathetic | mitfühlend | showing that you understand someone's problems | Nicht „sympathisch“ (likeable). He gave me a sympathetic smile.
      brave | mutig | not afraid of danger | Nicht „brav“ (well-behaved). The brave girl jumped in.
      self-conscious | gehemmt | nervous about what other people think of you | Nicht „selbstbewusst“ (self-confident). He is self-conscious about his voice.
      handy | praktisch | useful and easy to use | Nicht „Handy“ (mobile phone). This tool is very handy.
      billion | die Milliarde | the number 1,000,000,000 | Nicht „Billion“ (trillion). It cost two billion dollars.
      mist | der leichte Nebel | very thin fog | Nicht „Mist“ (manure, rubbish). Mist covered the lake.
      fabric | der Stoff | material used to make clothes | Nicht „Fabrik“ (factory). The fabric feels soft.
      map | die Landkarte | a drawing that shows where places are | Nicht „Mappe“ (folder). Look at the map.
      note | die Notiz | a short piece of writing to help you remember | Nicht „Note“ in der Schule (grade, mark). I left you a note.
      rent | die Miete | money you pay every month for a flat | Nicht „Rente“ (pension). The rent is too high.
      wand | der Zauberstab | a thin stick used for magic | Nicht „Wand“ (wall). The witch lifted her wand.
      warehouse | das Lagerhaus | a big building where goods are kept | Nicht „Warenhaus“ (department store). The boxes are in the warehouse.
      novel | der Roman | a long book that tells an invented story | Nicht „Novelle“ (novella). I'm reading a crime novel.
      gymnasium | die Turnhalle | a large room for sports | Nicht „Gymnasium“ (grammar school, high school). We play in the gymnasium.
      formula | die Formel | a group of signs that shows a rule in maths or science | Nicht „Formular“ (form). Write down the formula.
      genial | freundlich, herzlich | friendly and cheerful | Nicht „genial“ (brilliant). Our host was genial.
      ordinary | gewöhnlich | normal, not special | Nicht „ordinär“ (vulgar). It was an ordinary day.
      pathetic | erbärmlich | so weak or bad that you feel pity or no respect | Nicht „pathetisch“ (overly emotional). What a pathetic excuse!
      to spend | ausgeben, verbringen | to use money or time | Nicht „spenden“ (donate). I spend too much on books.
      to wonder | sich fragen | to want to know something | Nicht „sich wundern“ (be surprised). I wonder where he is.
      to overhear | zufällig mithören | to hear what others say without wanting to | Nicht „überhören“ (miss, not hear). I overheard their plan.
      to oversee | beaufsichtigen | to watch over work and make sure it is done well | Nicht „übersehen“ (overlook). She oversees the project.
      must not | nicht dürfen | to be not allowed to do something | Nicht „nicht müssen“ (don't have to). You must not smoke here.
      who | wer | which person | Nicht „wo“ (where). Who is that?
      where | wo | in which place | Nicht „wer“ (who). Where are you?
      preservative | das Konservierungsmittel | something added to food so that it stays good for longer | Nicht „Präservativ“ (condom). This jam has no preservatives.
      concept | die Idee, der Begriff | a general idea | Ein erster Entwurf ist eher „a draft“. The concept is easy to understand.`),
  },
  {
    id: "redewendungen", titel: "Redewendungen", symbol: "🎬",
    beschreibung: "Aus Filmen, Serien und dem Alltag",
    woerter: lesen(`
      piece of cake | ein Kinderspiel | something very easy to do | The test was a piece of cake.
      break a leg | Hals- und Beinbruch | what you say to wish an actor good luck | Break a leg tonight!
      once in a blue moon | alle Jubeljahre | almost never | We eat out once in a blue moon.
      to spill the beans | sich verplappern | to tell a secret | Who spilled the beans?
      to hit the road | sich auf den Weg machen | to leave and start a journey | It's late, let's hit the road.
      to call it a day | Feierabend machen | to stop working for now | I'm tired, let's call it a day.
      under the weather | angeschlagen | not feeling well | I'm a bit under the weather.
      it's up to you | das liegt bei dir | you can decide | Pizza or pasta? It's up to you.
      to pull someone's leg | jemanden auf den Arm nehmen | to tell someone something untrue as a joke | Relax, I'm pulling your leg.
      to cost an arm and a leg | ein Vermögen kosten | to be very expensive | That car costs an arm and a leg.
      to beat around the bush | um den heißen Brei reden | to talk a lot but avoid the real subject | Stop beating around the bush.
      to bite the bullet | in den sauren Apfel beißen | to do something unpleasant that you cannot avoid | I bit the bullet and called him.
      to get cold feet | kalte Füße bekommen | to become too afraid to do what you planned | He got cold feet before the wedding.
      to give it a shot | es versuchen | to try something | I've never skied, but I'll give it a shot.
      to have second thoughts | Zweifel bekommen | to start to doubt a decision | I'm having second thoughts.
      to keep an eye on | im Auge behalten | to watch something so that it stays safe | Keep an eye on my bag, please.
      to let someone off the hook | jemanden davonkommen lassen | to allow someone to escape blame or a duty | The judge let him off the hook.
      out of the blue | aus heiterem Himmel | suddenly, when nobody expected it | She called me out of the blue.
      on the fence | unentschlossen | not able to choose between two sides | I'm still on the fence.
      to make ends meet | über die Runden kommen | to have just enough money to live | They work hard to make ends meet.
      no strings attached | ohne Bedingungen | with nothing expected in return | It's free, no strings attached.
      over my dead body | nur über meine Leiche | a strong way to say you will never allow it | You're selling the house? Over my dead body!
      rule of thumb | die Faustregel | a simple rule that is mostly right | As a rule of thumb, drink two litres a day.
      to see eye to eye | einer Meinung sein | to agree with each other | We don't always see eye to eye.
      speak of the devil | wenn man vom Teufel spricht | what you say when a person you talked about appears | Speak of the devil, here he comes!
      to sleep on it | eine Nacht darüber schlafen | to wait until the next day before you decide | Don't answer now, sleep on it.
      that rings a bell | das kommt mir bekannt vor | it sounds familiar | The name rings a bell.
      the last straw | der letzte Tropfen | the final small problem that makes you lose patience | That was the last straw, I quit.
      to turn a blind eye | ein Auge zudrücken | to pretend not to notice something wrong | The teacher turned a blind eye.
      you can say that again | das kannst du laut sagen | I agree with you completely | It's hot today. You can say that again!
      to have a crush on | verknallt sein in | to be secretly in love with someone | He has a crush on Emma.
      to freak out | ausflippen | to suddenly get very scared or angry | Don't freak out, but I lost the key.`),
  },
  {
    id: "biotech", titel: "Biotechnologie", symbol: "🧬",
    beschreibung: "Labor, Produktion und Qualität",
    woerter: lesen(`
      cell culture | die Zellkultur | living cells that grow in a dish or tank | The cell culture grows at 37 degrees.
      cell line | die Zelllinie | a family of cells that all come from one cell | This cell line is very stable.
      strain | der Stamm | one special type of bacteria or virus | They found a new strain of the virus.
      yeast | die Hefe | a tiny living thing that makes bread rise | Beer is made with yeast.
      enzyme | das Enzym | a natural substance that makes reactions go faster | This enzyme cuts DNA.
      protein | das Protein | a large molecule that does most of the work in cells | Insulin is a small protein.
      antibody | der Antikörper | something your body makes to fight an infection | The test looks for antibodies.
      antigen | das Antigen | a substance that makes the immune system react | The antigen sits on the surface.
      virus | das Virus | a very small thing that enters cells and makes you ill | The virus spreads through the air.
      vaccine | der Impfstoff | a medicine that teaches your body to fight a disease | The vaccine is given twice.
      gene | das Gen | a part of DNA that holds one instruction | This gene controls eye colour.
      gene expression | die Genexpression | the process of using the instruction in DNA to make a product | Heat changes gene expression.
      host cell | die Wirtszelle | a cell in which a virus lives and multiplies | The virus enters the host cell.
      growth medium | das Nährmedium | the liquid or gel that feeds cells | Change the growth medium every day.
      nutrient | der Nährstoff | something living things need as food | Sugar is an important nutrient.
      bioreactor | der Bioreaktor | a tank where cells or bacteria are grown under control | The bioreactor holds 200 litres.
      fermentation | die Fermentation | when yeast or bacteria change sugar into other things | Fermentation takes three days.
      to inoculate | beimpfen | to add a few cells to a fresh liquid so that they grow | We inoculate the flask in the morning.
      to incubate | inkubieren | to keep something warm so that it can grow | Incubate the plates overnight.
      incubator | der Brutschrank | a warm box in which cells grow | Put the dish in the incubator.
      to harvest | ernten | to collect the product when it is ready | We harvest the cells on day five.
      yield | die Ausbeute | the amount of product you get | We need to increase the yield.
      batch | die Charge | an amount of product made at one time | The whole batch was lost.
      upstream processing | die Kultivierung | the first half of production, where cells grow | Upstream ends with the harvest.
      downstream processing | die Aufarbeitung | the second half of production, where the product is cleaned | Downstream starts after the harvest.
      purification | die Aufreinigung | removing everything you do not want | Purification takes several steps.
      filtration | die Filtration | pushing a liquid through something with tiny holes | Filtration removes the cells.
      centrifuge | die Zentrifuge | a machine that spins very fast to separate things | Balance the centrifuge first.
      to dilute | verdünnen | to make a liquid weaker by adding water | Dilute the sample one to ten.
      buffer solution | die Pufferlösung | a liquid that keeps its pH stable | Prepare fresh buffer solution.
      sample | die Probe | a small amount taken for testing | Take a sample every hour.
      assay | der Test, das Nachweisverfahren | a lab test that measures how much of something there is | The assay takes two hours.
      shelf life | die Haltbarkeit | how long a product can be stored and still be good | The shelf life is two years.
      freeze-drying | die Gefriertrocknung | removing water from something that is ice-cold | Freeze-drying makes the vaccine stable.
      fill and finish | die Abfüllung und Endverpackung | putting the medicine into its final container and packing it | Fill and finish is the last step.
      vial | das Fläschchen, die Durchstechflasche | a very small glass bottle for medicine | Each vial holds ten doses.
      syringe | die Spritze | a tube with a needle for giving medicine | Use a new syringe each time.
      sterile | steril | completely free from bacteria | The needle must be sterile.
      cleanroom | der Reinraum | a room with almost no dust or germs | You need special clothes in the cleanroom.
      gowning | das Einkleiden | putting on special clothes before entering a clean area | Gowning takes ten minutes.
      airlock | die Schleuse | a small space between two doors that are never open together | Wait in the airlock.
      contamination | die Verunreinigung | when something dirty or unwanted gets in | Contamination stopped the production.
      microbial load | die Keimbelastung | the number of living germs on or in something | The microbial load was low.
      disinfectant | das Desinfektionsmittel | a chemical that kills germs on surfaces | Wipe the table with disinfectant.
      water for injection | das Wasser für Injektionszwecke | extremely pure water used to make medicines that go into the body | WFI = water for injection
      single-use bag | der Einwegbeutel | a plastic container that is thrown away afterwards | Single-use bags need no cleaning.
      to scale up | hochskalieren | to make a process work in a much larger size | We scaled up from 2 to 200 litres.
      equipment qualification | die Gerätequalifizierung | proving with documents that a machine works as it should | Equipment qualification comes before production.
      process validation | die Prozessvalidierung | proving that a way of making something always gives good results | Process validation needs three good batches.
      deviation | die Abweichung | when something was not done as the rules say | Please report every deviation.
      corrective action | die Korrekturmaßnahme | a step that removes the reason for a problem | CAPA = corrective and preventive action
      root cause | die Grundursache | the real, deepest reason for a problem | We found the root cause.
      batch record | das Chargenprotokoll | the document that shows how one lot was made | Sign the batch record here.
      batch release | die Chargenfreigabe | the official decision that a lot may be sold | Batch release took two weeks.
      side effect | die Nebenwirkung | an unwanted result of taking a medicine | Headache is a common side effect.
      clinical trial | die klinische Studie | a test of a new medicine with people | The clinical trial has 500 patients.
      dose | die Dosis | the amount of medicine you take at one time | The second dose is in March.
      approval | die Zulassung | official permission to sell a medicine | The drug got approval in Europe.`),
  },
  {
    id: "unregelmaessig", titel: "Unregelmäßige Verben", symbol: "🔁",
    beschreibung: "Mit allen drei Formen auf der Rückseite",
    woerter: lesen(`
      begin | beginnen | to start | begin – began – begun · The film begins at eight.
      break | brechen, kaputt machen | to damage something so that it is in pieces | break – broke – broken · Who broke the cup?
      bring | bringen, mitbringen | to take something with you to a place | bring – brought – brought · Bring a friend!
      build | bauen | to make something by putting parts together | build – built – built · They built a bridge.
      buy | kaufen | to get something by paying for it | buy – bought – bought · I bought new shoes.
      catch | fangen | to stop something moving through the air with your hands | catch – caught – caught · Catch the ball!
      choose | wählen, aussuchen | to decide which one you want | choose – chose – chosen · Choose a colour.
      draw | zeichnen | to make a picture with a pencil | draw – drew – drawn · She drew a horse.
      drink | trinken | to take liquid into your mouth and swallow it | drink – drank – drunk · I drank some water.
      drive | fahren | to control a car | drive – drove – driven · He drove to Basel.
      eat | essen | to put food in your mouth and swallow it | eat – ate – eaten · We ate at noon.
      fall | fallen | to go down to the ground suddenly | fall – fell – fallen · Leaves fall in autumn.
      feel | fühlen | to have an emotion or notice something by touch | feel – felt – felt · I feel happy.
      fight | kämpfen | to use force or words against someone | fight – fought – fought · They fought for freedom.
      find | finden | to discover something you were looking for | find – found – found · I found my keys.
      fly | fliegen | to move through the air | fly – flew – flown · Birds fly south.
      forget | vergessen | to not remember | forget – forgot – forgotten · I forgot her name.
      forgive | verzeihen | to stop being angry with someone | forgive – forgave – forgiven · Please forgive me.
      freeze | gefrieren | to turn into ice | freeze – froze – frozen · The lake froze.
      give | geben | to put something into another person's hands | give – gave – given · She gave me a book.
      grow | wachsen | to get bigger | grow – grew – grown · Children grow fast.
      hide | verstecken | to put something where nobody can see it | hide – hid – hidden · He hid the letter.
      hold | halten | to have something in your hand | hold – held – held · Hold my hand.
      keep | behalten | to have something and not give it back | keep – kept – kept · You can keep it.
      know | wissen, kennen | to have information in your mind | know – knew – known · I knew the answer.
      lead | führen | to go first and show the way | lead – led – led · She led the team.
      leave | verlassen | to go away from a place | leave – left – left · We left at six.
      lend | verleihen | to let someone use your thing for a while | lend – lent – lent · I lent him my car.
      lose | verlieren | to no longer have something, or to not win | lose – lost – lost · We lost the game.
      mean | bedeuten | to have a certain sense, as words do | mean – meant – meant · What does it mean?
      meet | treffen | to come together with someone | meet – met – met · We met in Paris.
      pay | bezahlen | to give money for something | pay – paid – paid · Who paid the bill?
      read | lesen | to look at words and understand them | read – read – read · I read it yesterday.
      ride | reiten | to sit on a horse or bike and move along | ride – rode – ridden · She rode a horse.
      rise | steigen, aufgehen | to move up | rise – rose – risen · The sun rises early.
      run | rennen | to move very fast on your feet | run – ran – run · He ran home.
      sell | verkaufen | to give something to someone for money | sell – sold – sold · They sold the house.
      shake | schütteln | to move quickly from side to side | shake – shook – shaken · Shake the bottle.
      sing | singen | to make music with your voice | sing – sang – sung · We sang all night.
      sleep | schlafen | to rest with your eyes closed, usually at night | sleep – slept – slept · I slept well.
      speak | sprechen | to say words | speak – spoke – spoken · Do you speak German?
      spend | ausgeben, verbringen | to use money or time | spend – spent – spent · We spent a week in Rome.
      steal | stehlen | to take something that is not yours | steal – stole – stolen · Someone stole my bike.
      swim | schwimmen | to move through water with your arms and legs | swim – swam – swum · I swam in the sea.
      take | nehmen | to reach for something and get hold of it | take – took – taken · Take an umbrella.
      teach | unterrichten | to help people learn | teach – taught – taught · She teaches maths.
      tell | erzählen, sagen | to give someone information in words | tell – told – told · Tell me a story.
      think | denken | to use your mind | think – thought – thought · I thought of you.
      throw | werfen | to send something through the air with your hand | throw – threw – thrown · Throw the ball!
      understand | verstehen | to know what something means | understand – understood – understood · I understood nothing.
      write | schreiben | to put words on paper | write – wrote – written · He wrote a letter.`),
  },
  {
    id: "phrasal", titel: "Phrasal Verbs", symbol: "🧩",
    beschreibung: "Verben, die mit einem kleinen Wort ihre Bedeutung ändern",
    woerter: lesen(`
      break down | eine Panne haben | to stop working, said of a car or machine | The car broke down.
      bring up | zur Sprache bringen | to start talking about a subject | She brought up the budget.
      call off | absagen | to decide that an event will not happen | They called off the meeting.
      carry on | weitermachen | to continue | Please carry on.
      carry out | durchführen | to do something that was planned | We carried out a test.
      come across | zufällig finden | to find something by chance | I came across an old photo.
      come up with | sich ausdenken | to have an idea | He came up with a plan.
      cut down on | reduzieren | to use or eat less of something | I cut down on sugar.
      figure out | herausfinden | to understand something by thinking about it | I can't figure it out.
      fill in | ausfüllen | to write the missing information on a form | Fill in this form.
      find out | erfahren | to get new information | I found out yesterday.
      get along | sich gut verstehen | to be friendly with each other | We get along well.
      get over | hinwegkommen über | to feel well again after an illness or a sad time | She got over the flu.
      give up | aufgeben | to stop trying | Don't give up!
      go through | durchmachen | to live through a difficult time | He went through a lot.
      hang out | Zeit verbringen | to spend free time somewhere without a plan | We hung out at the park.
      hold on | warten | to wait for a short time | Hold on a second.
      look after | sich kümmern um | to take care of someone | She looks after her brother.
      look for | suchen | to try to find | I'm looking for my keys.
      look forward to | sich freuen auf | to be happy about something that will happen | I look forward to seeing you.
      make up | erfinden | to invent something that is not true | He made up a story.
      pick up | abholen | to go and get someone, often by car | I'll pick you up at six.
      point out | hinweisen auf | to tell someone about a fact they may not have noticed | She pointed out a mistake.
      put off | verschieben | to do something later than you should | Don't put it off.
      put up with | sich gefallen lassen | to accept something annoying without complaining | I won't put up with it.
      run into | zufällig treffen | to meet someone by chance | I ran into Tom.
      run out of | nicht mehr haben | to use all of something so that nothing is left | We ran out of milk.
      set up | einrichten | to get something ready for use | We set up a new system.
      show up | auftauchen | to arrive where people expect you | He didn't show up.
      sort out | klären | to solve a problem | I'll sort it out.
      take over | übernehmen | to get control of something from another person | She took over the project.
      turn down | ablehnen | to say no to an offer | He turned down the offer.
      turn out | sich herausstellen | to have a certain result in the end | It turned out well.
      work out | trainieren | to do sport to stay fit | I work out twice a week.`),
  },
];

/** Paketeintrag zu einem Wort, das vor den Erklärungen in die Liste kam. */
const nachTitel = new Map(PAKETE.map((p) => [p.titel, new Map(p.woerter.map((w) => [w.wort, w]))]));
export const ausPaket = (w) => (w.quelle?.art === "paket" ? nachTitel.get(w.quelle.titel)?.get(w.wort) : undefined);
