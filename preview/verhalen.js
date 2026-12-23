/* Acht avonden, vooraf geschreven. Elke scène: [tekst, [keuze, volgende scène], [keuze, volgende scène]].
   Een scène zonder keuzes is een einde. Elk verhaal begint bij a. */
window.LAS_STORIES = {
  sophie: { place: "De stad in, na de laatste tram", scenes: {
    a: ["De laatste tram is weg. Sophie kijkt naar de lege halte, dan naar jou. “Lopen dan maar,” zegt ze. “Of had jij een slechter idee?”", ["Loop met haar mee", "b"], ["Stel een slechter idee voor", "c"]],
    b: ["Drie straten verder brandt nog licht boven een platenzaak. Ze trekt aan je mouw. “Eén nummer. Als jij kiest, mag ik daarna een vraag stellen.”", ["Kies iets om op te dansen", "d"], ["Kies iets langzaams", "e"]],
    c: ["“Taart om middernacht? Dat is geen slecht idee, dat is het beste idee van de avond.” De bakker kent haar. Natuurlijk kent de bakker haar.", ["Deel één punt met twee vorken", "e"], ["Bestel er twee en geef niets weg", "d"]],
    d: ["Ze lacht zo hard dat iemand boven een raam opent. “Goed,” zegt ze, buiten adem. “Nu mijn vraag: wanneer zie ik je weer?”", ["Zeg: morgen. Of anders nu", "f"], ["Zeg dat ze je nog steeds ziet", "g"]],
    e: ["Het wordt stil, op de goede manier. Ze leunt tegen de deurpost. “Je mag best nog even blijven,” zegt ze. “Ik zeg het maar één keer.”", ["Blijf", "g"], ["Vraag of ze het nog eens zegt", "h"]],
    f: ["“Nu kan ook,” zegt ze. Het begint te regenen en geen van jullie gaat sneller lopen. Onder een luifel schudt ze de druppels uit haar haar. Er is plek voor anderhalf mens, dus ze komt dichterbij.", ["Sla je jas om haar heen", "i"], ["Vraag hoever het is naar haar huis", "g"]],
    g: ["Haar voordeur klemt. Dat doet hij altijd, zegt ze, en ze leunt met haar rug tegen het hout terwijl ze je aankijkt. “Je moet even helpen duwen.” Geen van jullie duwt.", ["Kom een stap dichterbij", "i"], ["Duw de deur open", "j"]],
    h: ["“Ik zei: één keer.” Ze doet streng, maar haar mondhoek werkt tegen. Ze haakt een vinger achter de knoop van je jas. “Goed. Blijf. Tevreden?”", ["Nog niet helemaal", "i"], ["Heel tevreden", "j"]],
    i: ["Ze ruikt naar vanille en nachtlucht. De eerste kus is kort, alsof ze iets wil controleren. De tweede duurt een stuk langer. Ergens slaat een klok, en jullie tellen geen van beiden mee."],
    j: ["Binnen brandt één lampje. Ze schopt haar schoenen uit, legt een plaat op en draait zich om. “Het grote licht doe ik nooit aan,” zegt ze. Dan komt ze langzaam naar je toe, en de naald zoekt het eerste nummer."]
  } },

  malik: { place: "Een concertzaal, na het applaus", scenes: {
    a: ["De zaal is leeggelopen. Malik staat nog op het podium, zijn jasje over de lessenaar, zijn mouwen opgerold. Hij ziet je op rij vier zitten en wenkt met twee vingers. “Jij bent gebleven. Dat doet niemand.”", ["Loop het podium op", "b"], ["Blijf zitten en laat hem komen", "c"]],
    b: ["Van hierboven is de zaal groter dan je dacht. Hij komt achter je staan en geeft je zijn dirigeerstok. “Rustig in je pols,” zegt hij bij je oor. Zijn hand sluit om de jouwe.", ["Laat hem je hand leiden", "d"], ["Draai je om", "e"]],
    c: ["Hij glimlacht, alsof je een test hebt gehaald. Dan komt hij het trapje af, zonder haast, en gaat op de stoel naast je zitten. “Goed,” zegt hij zacht. “Jouw tempo.”", ["Vraag wat hij hoort als het stil is", "f"], ["Leg je hand naast de zijne", "e"]],
    d: ["Samen trekken jullie een boog door de lucht. Er klinkt niets, en toch krijg je kippenvel. “Daar,” fluistert hij. “Precies daar houdt iedereen zijn adem in.” Jij ook, merk je.", ["Leun tegen hem aan", "e"], ["Vraag om een stuk voor jou alleen", "g"]],
    e: ["Zijn gezicht is dichterbij dan je had verwacht. Hij kijkt naar je ogen, naar je mond, en dan weer naar je ogen. “Zeg het als ik te snel ga,” zegt hij. Hij beweegt nauwelijks.", ["Zeg dat hij te langzaam gaat", "h"], ["Zeg niets en kijk terug", "i"]],
    f: ["“Jouw adem,” zegt hij. “En dat die net veranderde.” Hij staat op en steekt zijn hand uit. “Kom. Er staat beneden een vleugel die ze zijn vergeten af te sluiten.”", ["Pak zijn hand", "g"], ["Trek hem terug in zijn stoel", "e"]],
    g: ["Hij speelt iets langzaams, zonder bladmuziek. Jij zit naast hem op de kruk, heup tegen heup, en bij elke lage noot voel je zijn arm bewegen. Halverwege houdt hij op. “Het einde heb ik nog niet geschreven.”", ["Schrijf het samen", "h"], ["Zeg dat het einde kan wachten", "i"]],
    h: ["Hij lacht, laag en kort, en trekt je naar zich toe. De kus begint zacht en blijft dat niet lang. Boven de zaal gaat het licht uit, rij voor rij. Geen van jullie kijkt op."],
    i: ["Zijn duim strijkt langs je kaak, één keer, heel rustig. “Morgen moet ik weer van alles,” zegt hij. “Vanavond heb ik alleen jou.” Hij hangt zijn jasje om je schouders en houdt de deur van de artiestenuitgang voor je open."]
  } },

  amara: { place: "Een atelier dat naar hout en was ruikt", scenes: {
    a: ["Amara trekt het laken van een nieuwe bank en let alleen op jouw gezicht. “Hier heeft nog niemand op gezeten,” zegt ze. “Ik zocht iemand met een goede zit.” Ze hoort zelf hoe dat klinkt en begint te lachen.", ["Klop op de plek naast je", "b"], ["Vraag wat een goede zit is", "c"]],
    b: ["Ze ploft naast je neer, trekt haar benen onder zich en bestudeert je van opzij. Haar krullen ruiken naar amandel. “Te ver,” besluit ze. “De bank is goed. Jij zit verkeerd.”", ["Schuif op tot je haar raakt", "d"], ["Zeg dat zij maar moet schuiven", "e"]],
    c: ["“Dat meet ik zelf op.” Ze haalt een rolmaat uit haar achterzak en legt het lint langs je schouders. Ze heeft er opvallend veel tijd voor nodig. “Hm,” zegt ze. “Precies mijn maat.”", ["Trek haar aan het lint naar je toe", "d"], ["Vraag wat ze nog meer wil meten", "e"]],
    d: ["Er zit nu niet veel meer tussen jullie dan haar zijden blouse en een slechte smoes. Ze legt haar hand plat op je borst. “Je hart doet raar,” zegt ze. “Dat komt vast door de vering.”", ["Geef de vering de schuld", "f"], ["Zeg dat het door haar komt", "g"]],
    e: ["“Zo, jij durft.” Ze trekt één wenkbrauw op en komt zo dichtbij dat je haar wimpers kunt tellen. “Tien seconden,” zegt ze. “Wie het eerst lacht, betaalt het eten.”", ["Lach meteen, met opzet", "f"], ["Hou het vol", "g"]],
    f: ["Ze lacht met haar hele gezicht en laat zich achterovervallen, met jou aan je mouw erachteraan. De bank kraakt niet. “Kwaliteit,” fluistert ze, haar neus vlak bij die van jou.", ["Test de bank nog wat grondiger", "h"], ["Neem haar mee uit eten", "i"]],
    g: ["Het wordt stil. Voor het eerst vanavond heeft Amara geen weerwoord. Ze kijkt naar je mond, en ze weet dat je het ziet. “Zeg iets,” zegt ze zacht.", ["Zeg alleen haar naam", "h"], ["Zeg dat je honger hebt", "i"]],
    h: ["Ze kust je alsof ze een discussie wint. Daarna nog eens, langzamer, alsof ze hem ook best wil verliezen. De lamp boven de werkbank zoemt. “Deze bank,” zegt ze tegen je lippen, “gaat niet in de verkoop.”"],
    i: ["Om elf uur zitten jullie aan een tafeltje dat te klein is voor twee borden. Onder tafel rust haar blote voet tegen je enkel. “Het toetje,” zegt ze, en ze schuift de kaart ongelezen weg, “nemen we thuis.”"]
  } },

  ravi: { place: "Backstage, na de voorstelling", scenes: {
    a: ["De laatste bezoekers zoeken hun jas. Ravi zit op de rand van het podium en wijst naar jou. “Jij. Je lachte om elke grap, behalve die over mijn ex. Ik moet weten waarom.”", ["Zeg dat die grap te eerlijk was", "b"], ["Zeg dat je op zijn handen lette", "c"]],
    b: ["Hij is twee tellen stil. Voor hem is dat lang. “Au,” zegt hij dan, en hij lacht er scheef bij. “Kom mee naar achteren. Wie zo goed luistert, krijgt van mij een lauw biertje.”", ["Ga mee", "d"], ["Alleen als hij iets eerlijks vertelt", "e"]],
    c: ["Hij kijkt naar zijn handen alsof hij ze voor het eerst ziet. “Deze? Die improviseren maar wat.” Hij springt van het podium en landt net iets te dicht bij je. Hij doet geen stap terug.", ["Doe zelf ook geen stap terug", "e"], ["Vraag om een rondleiding", "d"]],
    d: ["De gang achter het toneel is smal en hangt vol kostuums. Halverwege blijft hij steken tussen een berenpak en een bruidsjurk, met jou tegen zich aan. “Dit stond niet in het script,” zegt hij. “Ik zweer het.”", ["Zet hem de berenmuts op", "f"], ["Vraag wat er dan wel in stond", "g"]],
    e: ["“Oké. Iets eerlijks,” zegt hij. Zijn stem zakt een halve toon. “Ik heb de hele tweede helft voor jouw stoel gespeeld.” Hij grijnst er niet bij. Hij wacht.", ["Vraag hoe het nu verdergaat", "g"], ["Zeg dat er nu een grap hoort", "f"]],
    f: ["Hij probeert ernstig te kijken en het mislukt volledig. Jij begint, hij volgt, en al snel houden jullie elkaar overeind van het lachen. Dan is het ineens stil. Zijn hand ligt nog op je heup.", ["Kus hem midden in die stilte", "h"], ["Neem hem mee naar buiten", "i"]],
    g: ["“Geen idee,” zegt hij. Hij strijkt met zijn duim langs je mouw, bijna verlegen. “Ik weet altijd wat ik moet zeggen. Nu sta ik hier en denk ik alleen: vergeet niet te ademen.”", ["Kus hem voordat hij verder praat", "h"], ["Vraag hem mee voor een nachtwandeling", "i"]],
    h: ["Hij maakt een geluidje dat hij later zal ontkennen. Dan kust hij je terug, met een hand in je nek en een glimlach die je kunt voelen. Ergens valt een kledingrek om. “Applaus,” mompelt hij, en hij gaat gewoon door."],
    i: ["Buiten lopen jullie door lege straten met één portie friet en één vorkje. Op de brug blijft hij staan. “Ik had nog een compliment voor je,” zegt hij. “Maar het is lang, en het begint pas echt bij mij thuis.”"]
  } },

  yuna: { place: "Een radiostudio, kwart over één", scenes: {
    a: ["Het rode lampje gaat uit. Yuna schuift haar koptelefoon naar haar hals en draait haar stoel naar je toe. “Elf minuten muziek,” zegt ze. “Zolang hoef ik niet voor een hele stad te zorgen. Alleen voor jou.”", ["Rol je stoel naast de hare", "b"], ["Vraag wat ze anders doet in die tijd", "c"]],
    b: ["De wieltjes piepen. Ze wacht tot het weer stil is. “Subtiel,” zegt ze. Jullie knieën raken elkaar onder de mengtafel, en ze controleert een schuifje dat al goed stond.", ["Leg je hand naast de hare", "d"], ["Vraag of je op de rode knop mag drukken", "e"]],
    c: ["“Noedels eten. Naar de regen kijken. Soms iets hardop zeggen wat niemand mag horen.” Ze tikt tegen de microfoon, die uit staat. “Wil jij een keer?”", ["Zeg dat je de hele week aan haar dacht", "d"], ["Doe een walvis na", "e"]],
    d: ["Ze kijkt je aan, lang genoeg om er warm van te worden. “Dit ga ik niet uitzenden,” zegt ze zacht. Haar pink schuift over de jouwe en blijft daar liggen.", ["Haak je pink om de hare", "f"], ["Vraag hoeveel minuten er nog zijn", "g"]],
    e: ["“Nee,” zegt ze, zonder een spier te vertrekken. Dan trilt haar mondhoek. Ze verstopt haar gezicht tegen je schouder en je voelt haar lachen. Als het over is, blijft ze daar zitten.", ["Blijf heel stil zitten", "f"], ["Strijk het haar uit haar gezicht", "g"]],
    f: ["De regen tikt op het dakraam. Ze houdt één kant van de koptelefoon bij jouw oor en de andere bij het hare. De zangeres zingt over blijven. “Toeval,” zegt Yuna. “Ik heb deze plaat gisteren al klaargelegd.”", ["Kus haar tijdens het refrein", "h"], ["Blijf tot het laatste nummer", "i"]],
    g: ["“Vier minuten,” fluistert ze, zonder op de klok te kijken. Haar hand ligt in je nek. “Ik ben heel precies met tijd. Behalve vannacht, merk ik.”", ["Gebruik ze alle vier", "h"], ["Wacht tot haar uitzending klaar is", "i"]],
    h: ["Ze kust zoals ze praat, zacht en zonder haast. De plaat loopt af. Drie seconden stilte op de zender, dan vier. “Goedenacht,” zegt ze in de microfoon, een beetje buiten adem. “Er was hier een storing. We onderzoeken hem nog.”"],
    i: ["Om vijf uur doet ze de studio op slot. De straat glimt en de eerste bakker zwaait. Ze trekt je aan je jas naar zich toe, onder haar paraplu. “Ik woon hier om de hoek,” zegt ze. “Ik heb noedels, vinyl en heel dikke gordijnen.”"]
  } },

  mateo: { place: "Een steiger, vlak voor zonsondergang", scenes: {
    a: ["Het bootje ligt klaar. Mateo staat er al in, op blote voeten, zijn overhemd een paar knopen open van de warmte. Hij steekt zijn hand uit. “Ze ligt vandaag voor het eerst in het water,” zegt hij. “Ik wilde dat jij erbij was.”", ["Pak zijn hand en stap in", "b"], ["Spring zonder zijn hand", "c"]],
    b: ["Zijn hand is warm en een beetje ruw, en hij zou loslaten zodra je zat. Je zit al een tijdje. “Voor de balans,” zegt hij. Het water is spiegelglad.", ["Vraag of hij je leert zeilen", "d"], ["Zeg dat je balans nog niet goed is", "e"]],
    c: ["De boot schommelt, jij ook, en dan heeft hij je vast met twee armen. “Zo kan het ook,” zegt hij vlak bij je oor. Het schommelen stopt. Hij houdt je voor de zekerheid nog even vast.", ["Blijf zo staan", "e"], ["Vraag of jij mag sturen", "d"]],
    d: ["Hij gaat achter je zitten en legt jouw hand op het roer. “Voel je haar trekken? Niet tegenwerken.” Je voelt zijn stem in je rug. Voor jullie kleurt de baai oranje.", ["Leun achterover", "f"], ["Stuur expres de verkeerde kant op", "g"]],
    e: ["“Blijf dan maar dichtbij,” zegt hij, en hij kijkt je recht aan. Geen grapje, geen omweg. “Ik heb hier de hele week aan gedacht. Aan jou, in dit licht.”", ["Zeg dat jij dat ook deed", "f"], ["Vraag wat er in zijn hoofd gebeurde", "g"]],
    f: ["De zon zakt weg. Hij slaat een deken om jullie allebei en wrijft langzaam warmte in je armen. Zijn lippen raken je slaap, bijna per ongeluk. “Mag ik?” vraagt hij.", ["Draai je gezicht naar hem toe", "h"], ["Zeg: ja, straks bij het vuur", "i"]],
    g: ["Hij lacht en laat het zeil zakken. De boot draait een halve slag en ligt dan stil, in een inham waar niemand jullie ziet. “Hier begon het,” zegt hij. “En het water was nog warm.” Hij staat al op de rand.", ["Spring achter hem aan", "j"], ["Hou hem in de boot", "h"]],
    h: ["Hij kust je zoals hij werkt, met aandacht en zonder iets over te slaan. Je proeft zout. Het hout kraakt zacht onder jullie. Pas veel later zegt hij: “Ze heeft nog geen naam, deze boot. Ik weet er nu een.”"],
    i: ["Op het strand maakt hij vuur met twee lucifers. Jullie eten met je handen en likken het zout van je vingers. Als het hout alleen nog gloeit, trekt hij je tegen zich aan, met je rug tegen zijn borst. “Blijf,” zegt hij. “Morgen varen we terug.”"],
    j: ["Het water sluit zich koel om je heen. Als je bovenkomt, is hij vlak bij je, met druppels in zijn wimpers. Hij legt een arm om je middel tot je zijn warmte door het water heen voelt. “Zo dus,” zegt hij. Daarna zegt hij een hele tijd niets."]
  } },

  samira: { place: "Haar atelier, tussen driehonderd flesjes", scenes: {
    a: ["Samira doet de deur achter je dicht en dimt de lamp. “Regel één,” zegt ze. “Je mag alles ruiken.” Ze loopt langs je en haar sjaal strijkt over je hand. “Regel twee vertel ik pas als je hem overtreedt.”", ["Vraag naar het flesje achter slot", "b"], ["Volg de geur van haar sjaal", "c"]],
    b: ["“Daar begint iedereen over.” Ze gaat voor het kastje staan, haar rug tegen het glas. Om haar hals hangt een klein sleuteltje. Ze ziet waar je kijkt en laat je rustig kijken. “Dat was regel twee,” zegt ze.", ["Vraag wat de straf is", "d"], ["Vraag wat het sleuteltje kost", "e"]],
    c: ["Je vindt haar bij het raam. Ze haalt de zijden sjaal van haar schouders en houdt hem voor je op. “Met je ogen open ruik je maar de helft,” zegt ze. “Vertrouw je me?”", ["Laat haar je blinddoeken", "d"], ["Zeg dat zij daarna aan de beurt is", "e"]],
    d: ["Haar sjaal ligt zacht over je ogen. Je hoort alleen haar hakken. Iets koels raakt je pols, dan warme adem erachteraan. “Raad maar,” fluistert ze, eerst links van je, dan rechts. “Elk goed antwoord brengt me dichterbij.”", ["Raad: saffraan", "f"], ["Raad expres fout", "g"]],
    e: ["Ze lacht zacht, alsof je iets zegt waar ze al een tijd op wachtte. “Jij speelt mee.” Ze zet een druppel op de binnenkant van haar pols en houdt die onder je neus. Saffraan, rook, en daaronder iets wat alleen zij heeft.", ["Hou haar pols vast", "f"], ["Zeg dat je niets ruikt", "g"]],
    f: ["“Goed,” zegt ze. “Heel goed.” Haar stem is vlak bij je oor en haar vingers lopen langs je kraag, op zoek naar niets in het bijzonder. “Nog één geur.” Ze legt je hand tegen haar hals. “Die zit hier.”", ["Buig je naar haar toe", "h"], ["Vraag eerst om het sleuteltje", "i"]],
    g: ["“Leugenaar,” zegt ze tevreden. Je voelt een vinger onder je kin, heel licht. “Je wilt gewoon dat het langer duurt.” Ze laat een stilte vallen die je tot in je knieën voelt. “Ik ook.”", ["Zeg dat je lang genoeg hebt gewacht", "h"], ["Zeg dat je morgen terugkomt", "i"]],
    h: ["Haar hals ruikt naar saffraan en warme huid. Je hoort haar adem stokken, heel even, en dat is het eerste wat ze vanavond niet had gepland. Dan vindt haar mond de jouwe. “Regel drie,” zegt ze ertussendoor. “Niet ophouden.”"],
    i: ["Ze legt het sleuteltje in je handpalm en vouwt je vingers dicht. “Morgen,” zegt ze. “Dan maak jij het open.” Bij de deur slaat ze haar sjaal om je nek en trekt je er nog één keer mee naar zich toe. Je kussen ruikt de hele nacht naar haar."]
  } },

  romy: { place: "Een bar zonder bordje, na sluitingstijd", scenes: {
    a: ["Romy draait de deur op slot en geeft jou de sleutel. Ze schopt haar laarzen uit en wijst naar de kruk recht voor haar. “Huisregel na sluitingstijd,” zegt ze. “Je kiest een drankje of een waarheid.”", ["Kies de waarheid", "b"], ["Kies het drankje", "c"]],
    b: ["“Durfal.” Ze leunt met haar ellebogen op de bar, haar gezicht vlak voor het jouwe. “Toen je binnenkwam, keek je naar mij of naar de flessen?” Achter haar staan honderd flessen. Je kunt er niet één noemen.", ["Zeg: welke flessen?", "d"], ["Zeg: naar je sproeten", "e"]],
    c: ["Ze schudt iets met gember en limoen, veel te lang en veel te dicht bij je. “Zonder alcohol,” zegt ze. “Ik wil dat je dit morgen nog weet.” Ze neemt de eerste slok en draait het glas zo dat haar lipafdruk naar jou wijst.", ["Vraag waar het tweede glas is", "d"], ["Drink precies daar", "e"]],
    d: ["Ze gooit haar hoofd naar achteren van het lachen. “Betrapt.” Ze springt op de bar en zit ineens recht voor je, haar blote voeten op de stang van je kruk. “Nu jij,” zegt ze. “Vraag mij iets. Iets stouts graag.”", ["Vraag wie haar het laatst liet blozen", "f"], ["Vraag haar ten dans", "g"]],
    e: ["Het blijft stil. Er kruipt iets roods van haar hals naar haar wangen. “Nee,” zegt ze streng, tegen haar eigen gezicht. “Dit telt niet. Het is hier warm.” De verwarming staat al een uur uit.", ["Vraag of je mag voelen hoe warm", "f"], ["Eis je prijs: een dans", "g"]],
    f: ["Ze pakt je hand en legt hem tegen haar wang. Gloeiend. “Jouw schuld,” zegt ze. “Als je dit doorvertelt, kom je er hier nooit meer in.” Ze laat je hand niet los.", ["Beloof dat je zwijgt", "h"], ["Beloof niets", "i"]],
    g: ["Ze zet de jukebox aan en trekt je tussen de tafels. Rock, maar een langzame. Haar armen om je nek, haar heupen tegen de jouwe. “Ik leid,” zegt ze. Een refrein later leidt er niemand meer.", ["Draai haar rond en vang haar op", "h"], ["Vraag van wie die motor buiten is", "i"]],
    h: ["“Ik wed,” zegt ze, een beetje schor, “dat jij me niet durft te zoenen.” Het is de makkelijkste weddenschap van je leven. Ze smaakt naar gember en limoen. Pas veel later zegt ze: “Verdorie. Verloren.” Ze klinkt er erg blij mee."],
    i: ["Even later zit je achter op haar motor, helm op, je armen strak om haar middel. De stad schiet in strepen voorbij. Bij het stoplicht leunt ze achterover tegen je aan. “Rechtsaf is jouw huis,” roept ze. “Linksaf het mijne. Zeg jij het maar.” Het licht springt op groen."]
  } }
};
