"""Les mots des documents de l'affaire 2, une ligne par phrase, dans les six langues.

L'ordre est toujours le meme : anglais, francais, espagnol, allemand, italien, portugais.
Une seule valeur pour toutes les langues : c'est un nom, ou un nombre qui s'ecrit pareil partout.
"""
ORDRE = ("en", "fr", "es", "de", "it", "pt")

MOTS = {
    # --- D1, le journal du vendredi matin
    "journal": ("The Beacon", "Le Fanal", "El Faro", "Das Leuchtfeuer", "Il Faro", "O Farol"),
    "j_no": ("No. 11,508", "N° 11 508", "N.º 11 508", "Nr. 11 508", "N. 11 508", "N.º 11.508"),
    "j_date": ("Friday, December 14, 1934, Morning Edition", "Vendredi 14 décembre 1934, édition du matin", "Viernes 14 de diciembre de 1934, edición de la mañana", "Freitag, 14. Dezember 1934, Morgenausgabe", "Venerdì 14 dicembre 1934, edizione del mattino", "Sexta-feira, 14 de dezembro de 1934, edição da manhã"),
    "j_prix": ("3 cents", "3 cents", "3 centavos", "3 Cent", "3 centesimi", "3 centavos"),
    "j_titre": ("The Snow Closes the Bridge", "La neige ferme le pont", "La nieve cierra el puente", "Der Schnee sperrt die Brücke", "La neve chiude il ponte", "A neve fecha a ponte"),
    "j_sous": ("Eight inches since nine o'clock, and the harbor cut off until morning", "Vingt centimètres depuis neuf heures, et le port coupé de la ville jusqu'au matin", "Veinte centímetros desde las nueve, y el puerto aislado hasta la mañana", "Zwanzig Zentimeter seit neun Uhr, und der Hafen bis zum Morgen abgeschnitten", "Venti centimetri dalle nove, e il porto isolato fino al mattino", "Vinte centímetros desde as nove, e o porto isolado até de manhã"),
    "j_a1": ("It started at nine in the evening, all at once. By ten you could no longer tell the sidewalk from the street.", "Elle est tombée à 21 heures, d'un seul coup. À 22 heures, on ne distinguait plus le trottoir de la rue.", "Empezó a las nueve de la noche, de golpe. A las diez ya no se distinguía la acera de la calle.", "Um 21 Uhr ging es los, auf einen Schlag. Um 22 Uhr war der Gehweg nicht mehr von der Straße zu unterscheiden.", "È cominciata alle nove di sera, tutta insieme. Alle dieci non si distingueva più il marciapiede dalla strada.", "Começou às nove da noite, de uma vez. Às dez já não dava para distinguir a calçada da rua."),
    "j_a2": ("<b>The city closed the harbor bridge at {2130}, in both directions.</b> Nobody crossed it before six this morning.", "<b>La ville a fermé le pont du port à {2130}, dans les deux sens.</b> Personne ne l'a passé avant six heures ce matin.", "<b>La ciudad cerró el puente del puerto a las {2130}, en los dos sentidos.</b> Nadie lo cruzó antes de las seis de esta mañana.", "<b>Die Stadt hat die Hafenbrücke um {2130} Uhr gesperrt, in beide Richtungen.</b> Vor sechs Uhr früh kam niemand hinüber.", "<b>Il comune ha chiuso il ponte del porto alle {2130}, nei due sensi.</b> Nessuno l'ha attraversato prima delle sei di stamattina.", "<b>A cidade fechou a ponte do porto às {2130}, nos dois sentidos.</b> Ninguém passou antes das seis desta manhã."),
    "j_a3": ("“Two barriers and a lantern,” says the bridge keeper. “A dog went around. That was all.”", "« Deux barrières et une lanterne, raconte le gardien. Un chien est passé par-dessous. C'est tout. »", "«Dos vallas y un farol —cuenta el guarda—. Un perro pasó por debajo. Nada más.»", "»Zwei Schranken und eine Laterne«, erzählt der Brückenwärter. »Ein Hund ist unten durch. Sonst keiner.«", "«Due sbarre e una lanterna», racconta il guardiano. «Un cane è passato sotto. E basta.»", "“Duas barreiras e um lampião”, conta o guarda. “Um cachorro passou por baixo. Só isso.”"),
    "j_leg": ("The harbor bridge, last night. (Photo: The Beacon)", "Le pont du port, hier soir. (Photo Le Fanal)", "El puente del puerto, anoche. (Foto El Faro)", "Die Hafenbrücke, gestern Abend. (Foto: Das Leuchtfeuer)", "Il ponte del porto, ieri sera. (Foto Il Faro)", "A ponte do porto, ontem à noite. (Foto O Farol)"),
    "j_b": ("Cab Drivers Vote Tonight", "Les taxis votent ce soir", "Los taxistas votan esta noche", "Taxifahrer stimmen heute ab", "I tassisti votano stasera", "Taxistas votam hoje à noite"),
    "j_b1": ("The drivers of the Comet Cab Company decide tonight whether to strike. They want new brakes, and their Christmas fund: $4,000, put aside all year in the company safe.", "Les chauffeurs de Comète Taxis décident ce soir s'ils font grève. Ils demandent des freins neufs, et leur caisse de Noël : 4 000 dollars, mis de côté toute l'année dans le coffre de la compagnie.", "Los taxistas de Taxis Cometa deciden esta noche si van a la huelga. Piden frenos nuevos y su fondo de Navidad: 4000 dólares, ahorrados todo el año en la caja fuerte de la compañía.", "Die Fahrer von Komet-Taxi entscheiden heute Abend über einen Streik. Sie wollen neue Bremsen und ihre Weihnachtskasse: 4000 Dollar, das ganze Jahr über im Tresor der Firma gespart.", "Gli autisti di Taxi Cometa decidono stasera se scioperare. Chiedono freni nuovi e la loro cassa di Natale: 4000 dollari, messi da parte tutto l'anno nella cassaforte della ditta.", "Os motoristas da Táxis Cometa decidem hoje à noite se entram em greve. Pedem freios novos e o fundo de Natal: 4.000 dólares, guardados o ano todo no cofre da empresa."),
    "j_b2": ("“The money is there,” their boss, Mr. Gus Halloran, told us on Wednesday.", "« L'argent est là », nous disait mercredi leur patron, M. Gus Halloran.", "«El dinero está ahí», nos decía el miércoles su patrón, el señor Gus Halloran.", "»Das Geld ist da«, sagte uns am Mittwoch ihr Chef, Herr Gus Halloran.", "«I soldi ci sono», ci diceva mercoledì il loro padrone, il signor Gus Halloran.", "“O dinheiro está lá”, nos dizia na quarta o patrão deles, o senhor Gus Halloran."),
    "j_c": ("Last Minute", "Dernière minute", "Última hora", "Letzte Meldung", "Ultim'ora", "Última hora"),
    "j_c1": ("Mr. Halloran was found dead at {2310} last night in his own garage, in the back of one of his cabs. Police are holding the staff. Captain Hale had no comment.", "M. Halloran a été trouvé mort hier soir à {2310} dans son garage, à l'arrière d'un de ses taxis. La police retient le personnel. Le commissaire Hale n'a pas fait de commentaire.", "El señor Halloran fue hallado muerto anoche a las {2310} en su garaje, en la parte de atrás de uno de sus taxis. La policía retiene al personal. El comisario Hale no hizo comentarios.", "Herr Halloran wurde gestern Abend um {2310} Uhr tot in seiner Garage gefunden, auf dem Rücksitz eines seiner Taxis. Die Polizei hält das Personal fest. Kommissar Hale wollte sich nicht äußern.", "Il signor Halloran è stato trovato morto ieri sera alle {2310} nella sua rimessa, sul sedile posteriore di uno dei suoi taxi. La polizia trattiene il personale. Il commissario Hale non ha rilasciato commenti.", "O senhor Halloran foi encontrado morto ontem às {2310} na sua garagem, no banco de trás de um dos seus táxis. A polícia retém os funcionários. O comissário Hale não quis comentar."),
    "j_pub0": ("COMET CABS", "COMÈTE TAXIS", "TAXIS COMETA", "KOMET-TAXI", "TAXI COMETA", "TÁXIS COMETA"),
    "j_pub1": ("DAY AND NIGHT", "JOUR ET NUIT", "DÍA Y NOCHE", "TAG UND NACHT", "GIORNO E NOTTE", "DIA E NOITE"),
    "j_pub2": ("Thirty cabs. Warm seats. Drivers who know the way, and some who sing.", "Trente voitures. Banquettes chaudes. Des chauffeurs qui connaissent la route, et certains qui chantent.", "Treinta coches. Asientos calientes. Conductores que conocen el camino, y algunos que cantan.", "Dreißig Wagen. Warme Sitze. Fahrer, die den Weg kennen, und manche singen.", "Trenta vetture. Sedili caldi. Autisti che conoscono la strada, e alcuni cantano.", "Trinta carros. Bancos quentes. Motoristas que conhecem o caminho, e alguns que cantam."),
    "j_m": ("The Weather", "Le temps", "El tiempo", "Das Wetter", "Il tempo", "O tempo"),
    "j_m1": ("Friday, snow. Saturday, snow. Sunday, bring a shovel.", "Vendredi, neige. Samedi, neige. Dimanche, prenez une pelle.", "Viernes, nieve. Sábado, nieve. Domingo, lleven una pala.", "Freitag Schnee. Samstag Schnee. Sonntag Schaufel mitbringen.", "Venerdì, neve. Sabato, neve. Domenica, portate una pala.", "Sexta, neve. Sábado, neve. Domingo, levem uma pá."),
    "j_p": ("Classifieds", "Petites annonces", "Anuncios", "Kleinanzeigen", "Piccoli annunci", "Classificados"),
    "j_p1": ("LOST one glove, left hand, harbor bridge. The other one misses it.", "PERDU un gant, main gauche, pont du port. L'autre s'ennuie.", "PERDIDO un guante, mano izquierda, puente del puerto. El otro lo echa de menos.", "VERLOREN ein Handschuh, links, Hafenbrücke. Der andere vermisst ihn.", "PERSO un guanto, mano sinistra, ponte del porto. L'altro ne sente la mancanza.", "PERDIDA uma luva, mão esquerda, ponte do porto. A outra sente falta."),
    "j_p2": ("FOUND black cat, Pier 4. It is not lost, it says.", "TROUVÉ chat noir, quai 4. Il dit qu'il n'est pas perdu.", "ENCONTRADO gato negro, muelle 4. Él dice que no está perdido.", "GEFUNDEN schwarzer Kater, Pier 4. Er sagt, er sei nicht verloren.", "TROVATO gatto nero, molo 4. Dice che non si è perso.", "ACHADO gato preto, cais 4. Ele diz que não está perdido."),
    "j_p3": ("FOR SALE sled, used once. Ask about the once.", "VENDS luge, servi une fois. Demander laquelle.", "VENDO trineo, usado una vez. Pregunten por esa vez.", "ZU VERKAUFEN Schlitten, einmal benutzt. Fragen Sie nach dem einen Mal.", "VENDO slitta, usata una volta. Chiedete di quella volta.", "VENDO trenó, usado uma vez. Perguntem dessa vez."),

    # --- D2, le medecin
    "m_titre": ("HARBOR DISTRICT MEDICAL EXAMINER", "INSTITUT MÉDICO-LÉGAL DU PORT", "INSTITUTO FORENSE DEL PUERTO", "GERICHTSMEDIZIN HAFENVIERTEL", "ISTITUTO DI MEDICINA LEGALE DEL PORTO", "INSTITUTO MÉDICO-LEGAL DO PORTO"),
    "m_no": ("Preliminary report No. 34-1213", "Rapport préliminaire n° 34-1213", "Informe preliminar n.º 34-1213", "Vorläufiger Bericht Nr. 34-1213", "Referto preliminare n. 34-1213", "Laudo preliminar n.º 34-1213"),
    "m_nom": ("Name", "Nom", "Nombre", "Name", "Nome", "Nome"),
    "m_nom2": ("HALLORAN, Gus, 57, cab company owner", "HALLORAN, Gus, 57 ans, patron de taxis", "HALLORAN, Gus, 57 años, dueño de taxis", "HALLORAN, Gus, 57, Taxiunternehmer", "HALLORAN, Gus, 57 anni, padrone di taxi", "HALLORAN, Gus, 57 anos, dono de táxis"),
    "m_lieu": ("Place", "Lieu", "Lugar", "Ort", "Luogo", "Local"),
    "m_lieu2": ("Comet Cab Company, back seat of cab 27", "Comète Taxis, banquette arrière du 27", "Taxis Cometa, asiento trasero del 27", "Komet-Taxi, Rücksitz der 27", "Taxi Cometa, sedile posteriore del 27", "Táxis Cometa, banco de trás do 27"),
    "m_vu": ("Examined at", "Examiné à", "Examinado a las", "Untersucht um", "Esaminato alle", "Examinado às"),
    "m_vu2": ("{2350}, Thursday, December 13, 1934", "{2350}, jeudi 13 décembre 1934", "{2350}, jueves 13 de diciembre de 1934", "{2350} Uhr, Donnerstag, 13. Dezember 1934", "{2350}, giovedì 13 dicembre 1934", "{2350}, quinta-feira, 13 de dezembro de 1934"),
    "m_heure": ("Time of death", "Heure de la mort", "Hora de la muerte", "Todeszeit", "Ora della morte", "Hora da morte"),
    "m_heure2": ("<b>Between {2210} and {2245}.</b>", "<b>Entre {2210} et {2245}.</b>", "<b>Entre las {2210} y las {2245}.</b>", "<b>Zwischen {2210} und {2245} Uhr.</b>", "<b>Tra le {2210} e le {2245}.</b>", "<b>Entre {2210} e {2245}.</b>"),
    "m_cause": ("Cause", "Cause", "Causa", "Ursache", "Causa", "Causa"),
    "m_cause2": ("Carbon monoxide. Exhaust gas, breathed in a closed car.", "Monoxyde de carbone. Des gaz d'échappement, respirés dans une voiture fermée.", "Monóxido de carbono. Gases de escape, respirados en un coche cerrado.", "Kohlenmonoxid. Auspuffgase, eingeatmet in einem geschlossenen Wagen.", "Monossido di carbonio. Gas di scarico, respirati in una macchina chiusa.", "Monóxido de carbono. Gás de escapamento, respirado num carro fechado."),
    "m_signe": ("Signs", "Signes", "Signos", "Anzeichen", "Segni", "Sinais"),
    "m_signe2": ("Cheeks very pink. A little whiskey on the breath.", "Les joues très roses. Un peu de whisky dans l'haleine.", "Las mejillas muy rosadas. Un poco de whisky en el aliento.", "Sehr rosige Wangen. Etwas Whiskey im Atem.", "Le guance molto rosa. Un po' di whisky nell'alito.", "As faces muito rosadas. Um pouco de uísque no hálito."),
    "m_lutte": ("Struggle", "Lutte", "Lucha", "Kampfspuren", "Lotta", "Luta"),
    "m_lutte2": ("None. He was asleep, with his hat on his knees.", "Aucune. Il dormait, son chapeau sur les genoux.", "Ninguna. Dormía, con el sombrero en las rodillas.", "Keine. Er schlief, den Hut auf den Knien.", "Nessuna. Dormiva, con il cappello sulle ginocchia.", "Nenhuma. Dormia, com o chapéu nos joelhos."),
    "m_obs": ("Observations", "Observations", "Observaciones", "Bemerkungen", "Osservazioni", "Observações"),
    "m_o1": ("He did not wake up. It takes a quarter of an hour, and it does not hurt.", "Il ne s'est pas réveillé. Il faut un quart d'heure, et on ne sent rien.", "No se despertó. Hace falta un cuarto de hora, y no se siente nada.", "Er ist nicht aufgewacht. Es dauert eine Viertelstunde, und man spürt nichts.", "Non si è svegliato. Ci vuole un quarto d'ora, e non si sente niente.", "Ele não acordou. Leva um quarto de hora, e não se sente nada."),
    "m_o2": ("I am asked if this could be an accident. A man who dozes off with the engine running, yes, it happens every winter. But when I arrived, the key was turned off.", "On me demande si c'est un accident. Un homme qui s'endort moteur allumé, oui, ça arrive chaque hiver. Mais à mon arrivée, le contact était coupé.", "Me preguntan si pudo ser un accidente. Un hombre que se duerme con el motor en marcha, sí, pasa cada invierno. Pero cuando llegué, el contacto estaba quitado.", "Man fragt mich, ob es ein Unfall war. Ein Mann, der bei laufendem Motor einschläft, ja, das kommt jeden Winter vor. Aber als ich kam, war die Zündung aus.", "Mi chiedono se può essere un incidente. Un uomo che si addormenta con il motore acceso, sì, capita ogni inverno. Ma quando sono arrivato, il motore era stato spento con la chiave.", "Perguntam se foi acidente. Um homem que dorme com o motor ligado, sim, acontece todo inverno. Mas quando cheguei, a chave estava desligada."),
    "m_o3": ("The dead do not turn off engines.", "Un mort ne coupe pas le contact.", "Los muertos no apagan motores.", "Tote stellen keine Motoren ab.", "I morti non spengono i motori.", "Morto não desliga motor."),
    "m_dr": ("Dr. A. Lorme", "Docteur A. Lorme", "Dr. A. Lorme", "Dr. A. Lorme", "Dott. A. Lorme", "Dr. A. Lorme"),
    "m_cachet": ("MEDICAL<br>EXAMINER<br>DEC 14, 1934", "INSTITUT<br>MÉDICO-LÉGAL<br>14 DÉC. 1934", "INSTITUTO<br>FORENSE<br>14 DIC. 1934", "GERICHTS-<br>MEDIZIN<br>14. DEZ. 1934", "MEDICINA<br>LEGALE<br>14 DIC. 1934", "INSTITUTO<br>MÉDICO-LEGAL<br>14 DEZ. 1934"),

    # --- D3, le plan
    "p_titre": ("Comet Cab Company, plan of the garage", "Comète Taxis, plan du garage", "Taxis Cometa, plano del garaje", "Komet-Taxi, Plan der Garage", "Taxi Cometa, pianta della rimessa", "Táxis Cometa, planta da garagem"),
    "p_par": ("drawn by Officer Perrin, Dec. 14, 1934", "dessiné par l'agent Perrin, 14 déc. 1934", "dibujado por el agente Perrin, 14 dic. 1934", "gezeichnet von Wachtmeister Perrin, 14. Dez. 1934", "disegnata dall'agente Perrin, 14 dic. 1934", "desenhada pelo agente Perrin, 14 dez. 1934"),
    "p_garage": ("GARAGE", "GARAGE", "GARAJE", "GARAGE", "RIMESSA", "OFICINA"),
    "p_standard": ("SWITCHBOARD", "STANDARD", "CENTRALITA", "VERMITTLUNG", "CENTRALINO", "CENTRAL"),
    "p_compta": ("OFFICE", "BUREAU", "DESPACHO", "BÜRO", "UFFICIO", "ESCRITÓRIO"),
    "p_box": ("BAY 19", "BOX 19", "COCHERA 19", "BOX 19", "BOX 19", "BOXE 19"),
    "p_cadenas": ("padlock", "cadenas", "candado", "Schloss", "lucchetto", "cadeado"),
    "p_etabli": ("workbench", "établi", "banco de trabajo", "Werkbank", "banco da lavoro", "bancada"),
    "p_porte": ("main door", "grande porte", "puerta grande", "großes Tor", "porta grande", "porta grande"),
    "p_petite": ("side door", "petite porte", "puerta pequeña", "Seitentür", "porta piccola", "porta pequena"),
    "p_rue": ("FORGE STREET", "RUE DES FORGES", "CALLE DE LAS FRAGUAS", "SCHMIEDEGASSE", "VIA DELLE FUCINE", "RUA DAS FORJAS"),
    "p_diner": ("DOT'S DINER", "DINER DE DOT", "DINER DE DOT", "DOTS DINER", "TAVOLA CALDA DI DOT", "LANCHONETE DA DOT"),
    "p_escalier": ("18 steps", "18 marches", "18 escalones", "18 Stufen", "18 gradini", "18 degraus"),
    "p_reserve": ("storeroom", "réserve", "almacén", "Lager", "magazzino", "depósito"),
    "p_note": ("The X is where he was. I measured everything twice. The cat moved.", "La croix, c'est là où il était. J'ai tout mesuré deux fois. Le chat a bougé.", "La cruz es donde estaba. Lo he medido todo dos veces. El gato se movió.", "Das Kreuz ist, wo er saß. Ich habe alles zweimal gemessen. Die Katze hat sich bewegt.", "La croce è dove si trovava. Ho misurato tutto due volte. Il gatto si è mosso.", "A cruz é onde ele estava. Medi tudo duas vezes. O gato se mexeu."),

    # --- D4, la feuille de route
    "f_titre": ("Trip sheet, cab 27", "Feuille de route, taxi 27", "Hoja de ruta, taxi 27", "Fahrtenblatt, Taxi 27", "Foglio di viaggio, taxi 27", "Folha de viagem, táxi 27"),
    "f_date": ("Thursday, December 13, 1934. Driver: O. Grady", "Jeudi 13 décembre 1934. Chauffeur : O. Grady", "Jueves 13 de diciembre de 1934. Conductor: O. Grady", "Donnerstag, 13. Dezember 1934. Fahrer: O. Grady", "Giovedì 13 dicembre 1934. Autista: O. Grady", "Quinta-feira, 13 de dezembro de 1934. Motorista: O. Grady"),
    "f_h": ("Time", "Heure", "Hora", "Zeit", "Ora", "Hora"),
    "f_t": ("Trip", "Course", "Carrera", "Fahrt", "Corsa", "Corrida"),
    "f_c": ("Odometer", "Compteur", "Cuentamillas", "Meilenstand", "Contamiglia", "Hodômetro"),
    "f_p": ("Fare", "Prix", "Precio", "Preis", "Prezzo", "Preço"),
    "f_0": ("Out of the garage", "Sortie du garage", "Salida del garaje", "Aus der Garage", "Uscita dalla rimessa", "Saída da garagem"),
    "f_1": ("Station to the Regent Hotel", "De la gare à l'hôtel Regent", "De la estación al hotel Regent", "Vom Bahnhof zum Hotel Regent", "Dalla stazione all'hotel Regent", "Da estação ao hotel Regent"),
    "f_2": ("Regent Hotel to the opera", "De l'hôtel Regent à l'opéra", "Del hotel Regent a la ópera", "Vom Hotel Regent zur Oper", "Dall'hotel Regent all'opera", "Do hotel Regent à ópera"),
    "f_3": ("Opera to Pier 4", "De l'opéra au quai 4", "De la ópera al muelle 4", "Von der Oper zum Pier 4", "Dall'opera al molo 4", "Da ópera ao cais 4"),
    "f_4": ("Pier 4 to the hospital", "Du quai 4 à l'hôpital", "Del muelle 4 al hospital", "Vom Pier 4 zum Krankenhaus", "Dal molo 4 all'ospedale", "Do cais 4 ao hospital"),
    "f_5": ("Back at the garage, key on the hook", "Rentré au garage, clé au crochet", "De vuelta al garaje, llave en el gancho", "Zurück in der Garage, Schlüssel am Haken", "Rientro in rimessa, chiave al gancio", "De volta à garagem, chave no gancho"),
    "f_n1": ("The muffler leaks. Third time I'm writing it. O. G.", "Le pot est percé. C'est la troisième fois que je l'écris. O. G.", "El silenciador pierde. Es la tercera vez que lo escribo. O. G.", "Der Auspuff ist undicht. Ich schreibe es zum dritten Mal. O. G.", "La marmitta perde. È la terza volta che lo scrivo. O. G.", "O escapamento está furado. É a terceira vez que escrevo. O. G."),
    "f_n2": ("Thursday, {1800}: inside washed, levers and all. J. M.", "Jeudi, {1800} : intérieur lavé, manettes comprises. J. M.", "Jueves, {1800}: interior lavado, palancas incluidas. J. M.", "Donnerstag, {1800} Uhr: innen geputzt, samt allen Hebeln. J. M.", "Giovedì, {1800}: interno lavato, leve comprese. J. M.", "Quinta, {1800}: interior lavado, alavancas também. J. M."),

    # --- D5, le registre
    "r_titre": ("Dispatch log", "Registre des courses", "Registro de carreras", "Fahrtenbuch", "Registro delle corse", "Registro das corridas"),
    "r_date": ("Thursday, December 13, 1934. At the board: N. Quill", "Jeudi 13 décembre 1934. Au standard : N. Quill", "Jueves 13 de diciembre de 1934. En la centralita: N. Quill", "Donnerstag, 13. Dezember 1934. In der Vermittlung: N. Quill", "Giovedì 13 dicembre 1934. Al centralino: N. Quill", "Quinta-feira, 13 de dezembro de 1934. Na central: N. Quill"),
    "r_v": ("Cab", "Taxi", "Taxi", "Taxi", "Taxi", "Táxi"),
    "r_ou": ("Where to", "Où", "Adónde", "Wohin", "Dove", "Para onde"),
    "r_r": ("Back", "Retour", "Vuelta", "Zurück", "Ritorno", "Volta"),
    "r_1": ("Opera, two ladies and a harp", "Opéra, deux dames et une harpe", "Ópera, dos señoras y un arpa", "Oper, zwei Damen und eine Harfe", "Opera, due signore e un'arpa", "Ópera, duas senhoras e uma harpa"),
    "r_2": ("Pier 4, then the hospital", "Quai 4, puis l'hôpital", "Muelle 4, luego el hospital", "Pier 4, dann Krankenhaus", "Molo 4, poi l'ospedale", "Cais 4, depois o hospital"),
    "r_3": ("Station, the 9 o'clock train", "Gare, le train de 21 heures", "Estación, el tren de las 21", "Bahnhof, der 21-Uhr-Zug", "Stazione, il treno delle 21", "Estação, o trem das 21"),
    "r_4": ("Pier 9, harbor side, by the bridge", "Quai 9, côté port, par le pont", "Muelle 9, lado del puerto, por el puente", "Pier 9, Hafenseite, über die Brücke", "Molo 9, lato porto, dal ponte", "Cais 9, lado do porto, pela ponte"),
    "r_bas": ("One line per trip. What is not written did not happen.", "Une ligne par course. Ce qui n'est pas écrit n'a pas eu lieu.", "Una línea por carrera. Lo que no está escrito no ha pasado.", "Eine Zeile pro Fahrt. Was nicht dasteht, ist nicht passiert.", "Una riga per corsa. Quello che non è scritto non è successo.", "Uma linha por corrida. O que não está escrito não aconteceu."),

    # --- D6, les plaintes
    "q_tete": ("COMPLAINT", "RÉCLAMATION", "QUEJA", "BESCHWERDE", "RECLAMO", "RECLAMAÇÃO"),
    "q_appel": ("Called last night at", "A appelé hier soir à", "Llamó anoche a las", "Rief gestern Abend an um", "Ha chiamato ieri sera alle", "Ligou ontem à noite às"),
    "q_1n": ("Mr. Pell, Opera Street", "M. Pell, rue de l'Opéra", "Sr. Pell, calle de la Ópera", "Herr Pell, Opernstraße", "Signor Pell, via dell'Opera", "Sr. Pell, rua da Ópera"),
    "q_1": ("The driver of the 27 sang the whole way. He would like to know the title.", "Le chauffeur du 27 a chanté tout le trajet. Il voudrait connaître le titre.", "El conductor del 27 cantó todo el camino. Quisiera saber el título.", "Der Fahrer der 27 hat die ganze Fahrt gesungen. Er wüsste gern den Titel.", "L'autista del 27 ha cantato per tutto il tragitto. Vorrebbe sapere il titolo.", "O motorista do 27 cantou o caminho todo. Ele gostaria de saber o título."),
    "q_2n": ("Mrs. Abernathy, Forge Street", "Mme Abernathy, rue des Forges", "Sra. Abernathy, calle de las Fraguas", "Frau Abernathy, Schmiedegasse", "Signora Abernathy, via delle Fucine", "Sra. Abernathy, rua das Forjas"),
    "q_2": ("It rang and rang. She counted to twenty. Nobody answered.", "Ça a sonné, sonné. Elle a compté jusqu'à vingt. Personne n'a répondu.", "Sonó y sonó. Contó hasta veinte. Nadie contestó.", "Es klingelte und klingelte. Sie hat bis zwanzig gezählt. Niemand ging ran.", "Ha suonato, suonato. Ha contato fino a venti. Non ha risposto nessuno.", "Tocou, tocou. Ela contou até vinte. Ninguém atendeu."),
    "q_3n": ("The hospital, night desk", "L'hôpital, accueil de nuit", "El hospital, guardia de noche", "Das Krankenhaus, Nachtpforte", "L'ospedale, portineria di notte", "O hospital, portaria da noite"),
    "q_3": ("Same thing: it rang for two minutes. The nurse went home on foot, in the snow.", "Pareil : deux minutes de sonnerie. L'infirmière est rentrée à pied, sous la neige.", "Igual: dos minutos sonando. La enfermera volvió a pie, bajo la nieve.", "Dasselbe: zwei Minuten Klingeln. Die Schwester ging zu Fuß heim, durch den Schnee.", "Uguale: due minuti di squilli. L'infermiera è tornata a piedi, sotto la neve.", "A mesma coisa: dois minutos tocando. A enfermeira voltou a pé, na neve."),
    "q_bas": ("Noted Friday morning, {0730}", "Noté vendredi matin, {0730}", "Anotado el viernes por la mañana, {0730}", "Notiert am Freitagmorgen, {0730} Uhr", "Annotato venerdì mattina, {0730}", "Anotado na sexta de manhã, {0730}"),

    # --- D7, les additions
    "a_tete": ("DOT'S DINER", "DINER DE DOT", "DINER DE DOT", "DOTS DINER", "TAVOLA CALDA DI DOT", "LANCHONETE DA DOT"),
    "a_date": ("THU. DEC. 13, 1934", "JEU. 13 DÉC. 1934", "JUE. 13 DIC. 1934", "DO. 13. DEZ. 1934", "GIO. 13 DIC. 1934", "QUI. 13 DEZ. 1934"),
    "a_fond": ("BACK TABLE", "TABLE DU FOND", "MESA DEL FONDO", "HINTERSTER TISCH", "TAVOLO IN FONDO", "MESA DO FUNDO"),
    "a_comptoir": ("COUNTER", "COMPTOIR", "BARRA", "THEKE", "BANCONE", "BALCÃO"),
    "a_cafe7": ("7 coffees", "7 cafés", "7 cafés", "7 Kaffee", "7 caffè", "7 cafés"),
    "a_encore": ("7 refills", "7 cafés resservis", "7 cafés más", "7-mal nachgeschenkt", "7 caffè, secondo giro", "7 cafés de novo"),
    "a_pain": ("1 bread and butter, shared", "1 pain beurre, partagé", "1 pan con mantequilla, compartido", "1 Butterbrot, geteilt", "1 pane e burro, diviso", "1 pão com manteiga, dividido"),
    "a_tarte": ("1 apple pie", "1 tarte aux pommes", "1 tarta de manzana", "1 Apfelkuchen", "1 torta di mele", "1 torta de maçã"),
    "a_cafe1": ("1 coffee", "1 café", "1 café", "1 Kaffee", "1 caffè", "1 café"),
    "a_offert": ("free", "offert", "gratis", "gratis", "offerto", "grátis"),
    "a_total": ("TOTAL", "TOTAL", "TOTAL", "SUMME", "TOTALE", "TOTAL"),
    "a_n1": ("Paid in pennies. Signed O. G.<br>He is a good man,<br>he is just slow.", "Payé en petites pièces.<br>Signé O. G. C'est un brave homme,<br>il est juste lent.", "Pagado en calderilla.<br>Firmado O. G. Es buena persona,<br>solo que es lento.", "Mit Kleingeld bezahlt.<br>Gezeichnet O. G. Ein guter Kerl,<br>nur langsam.", "Pagato in monetine.<br>Firmato O. G. È un brav'uomo,<br>è solo lento.", "Pago em moedinhas.<br>Assinado O. G. É boa gente,<br>só é devagar."),
    "a_n2": ("Jo M. Grease on the fork,<br>grease on the plate.<br>Ate the whole thing.", "Jo M. Du cambouis sur la fourchette,<br>du cambouis sur l'assiette.<br>Elle a tout fini.", "Jo M. Grasa en el tenedor,<br>grasa en el plato.<br>Se lo comió todo.", "Jo M. Schmiere an der Gabel,<br>Schmiere am Teller.<br>Alles aufgegessen.", "Jo M. Grasso sulla forchetta,<br>grasso sul piatto.<br>Ha finito tutto.", "Jo M. Graxa no garfo,<br>graxa no prato.<br>Comeu tudo."),

    # --- D8, le telephone
    "t_nom": ("Harbor Telephone Co.", "Téléphone du Port", "Teléfonos del Puerto", "Hafen-Telefon", "Telefoni del Porto", "Telefônica do Porto"),
    "t_sous": ("Comet Cab Company, office line", "Comète Taxis, ligne du bureau", "Taxis Cometa, línea del despacho", "Komet-Taxi, Büroanschluss", "Taxi Cometa, linea dell'ufficio", "Táxis Cometa, linha do escritório"),
    "t_no": ("Daily statement No. 347", "Relevé du jour n° 347", "Resumen del día n.º 347", "Tagesabrechnung Nr. 347", "Riepilogo del giorno n. 347", "Extrato do dia n.º 347"),
    "t_date": ("Thursday, December 13, 1934", "Jeudi 13 décembre 1934", "Jueves 13 de diciembre de 1934", "Donnerstag, 13. Dezember 1934", "Giovedì 13 dicembre 1934", "Quinta-feira, 13 de dezembro de 1934"),
    "t_1": ("{0910}, local call", "{0910}, appel local", "{0910}, llamada local", "{0910}, Ortsgespräch", "{0910}, chiamata urbana", "{0910}, chamada local"),
    "t_2": ("{1640}, local call (the dog track)", "{1640}, appel local (le cynodrome)", "{1640}, llamada local (el canódromo)", "{1640}, Ortsgespräch (Hunderennbahn)", "{1640}, chiamata urbana (il cinodromo)", "{1640}, chamada local (o canódromo)"),
    "t_3": ("{2200} to {2212}, Chicago, 12 minutes at $2", "{2200} à {2212}, Chicago, 12 minutes à 2 $", "{2200} a {2212}, Chicago, 12 minutos a 2 $", "{2200} bis {2212}, Chicago, 12 Minuten zu 2 $", "{2200} - {2212}, Chicago, 12 minuti a 2 $", "{2200} a {2212}, Chicago, 12 minutos a 2 $"),
    "t_tot": ("Total due", "Total à payer", "Total a pagar", "Zu zahlen", "Totale da pagare", "Total a pagar"),
    "t_bas": ("The operator stayed on the line: one voice, the same, from beginning to end.", "L'opératrice est restée en ligne : une seule voix, la même, du début à la fin.", "La operadora siguió en línea: una sola voz, la misma, de principio a fin.", "Das Fernamt war die ganze Zeit in der Leitung: eine Stimme, dieselbe, von Anfang bis Ende.", "La centralinista è rimasta in linea: una voce sola, la stessa, dall'inizio alla fine.", "A telefonista ficou na linha: uma só voz, a mesma, do começo ao fim."),
    "t_par": ("Caller:", "Demandeur :", "Solicitante:", "Anrufer:", "Richiedente:", "Solicitante:"),

    # --- D9, l'accident
    "c_titre": ("ACCIDENT REPORT", "RAPPORT D'ACCIDENT", "INFORME DE ACCIDENTE", "UNFALLBERICHT", "RAPPORTO D'INCIDENTE", "RELATÓRIO DE ACIDENTE"),
    "c_sous": ("Comet Cab Company, file No. 19-32", "Comète Taxis, dossier n° 19-32", "Taxis Cometa, expediente n.º 19-32", "Komet-Taxi, Akte Nr. 19-32", "Taxi Cometa, pratica n. 19-32", "Táxis Cometa, processo n.º 19-32"),
    "c_d": ("Date", "Date", "Fecha", "Datum", "Data", "Data"),
    "c_d2": ("November 8, 1932, {2320}", "8 novembre 1932, {2320}", "8 de noviembre de 1932, {2320}", "8. November 1932, {2320} Uhr", "8 novembre 1932, {2320}", "8 de novembro de 1932, {2320}"),
    "c_v": ("Cab", "Voiture", "Coche", "Wagen", "Vettura", "Carro"),
    "c_v2": ("No. 19", "N° 19", "N.º 19", "Nr. 19", "N. 19", "N.º 19"),
    "c_c": ("Driver", "Chauffeur", "Conductor", "Fahrer", "Autista", "Motorista"),
    "c_c2": ("D. Q., 24. Died at the scene.", "D. Q., 24 ans. Mort sur place.", "D. Q., 24 años. Murió en el acto.", "D. Q., 24. Am Unfallort gestorben.", "D. Q., 24 anni. Morto sul posto.", "D. Q., 24 anos. Morreu no local."),
    "c_f": ("Facts", "Faits", "Hechos", "Hergang", "Fatti", "Fatos"),
    "c_f2": ("The cab did not stop at the end of Pier 9.", "La voiture ne s'est pas arrêtée au bout du quai 9.", "El coche no se detuvo al final del muelle 9.", "Der Wagen hielt am Ende von Pier 9 nicht an.", "La vettura non si è fermata in fondo al molo 9.", "O carro não parou no fim do cais 9."),
    "c_b": ("Brakes", "Freins", "Frenos", "Bremsen", "Freni", "Freios"),
    "c_b2": ("In good condition, says the owner.", "En bon état, d'après le patron.", "En buen estado, según el patrón.", "In gutem Zustand, laut Inhaber.", "In buono stato, secondo il padrone.", "Em bom estado, segundo o patrão."),
    "c_e": ("Driver's condition", "État du chauffeur", "Estado del conductor", "Zustand des Fahrers", "Stato dell'autista", "Estado do motorista"),
    "c_e2": ("Drunk.", "Ivre.", "Ebrio.", "Angetrunken.", "Ubriaco.", "Embriagado."),
    "c_i": ("Compensation", "Indemnité", "Indemnización", "Entschädigung", "Indennizzo", "Indenização"),
    "c_i2": ("None. The company is not liable.", "Aucune. La compagnie n'est pas responsable.", "Ninguna. La compañía no es responsable.", "Keine. Die Firma haftet nicht.", "Nessuno. La ditta non è responsabile.", "Nenhuma. A empresa não é responsável."),
    "c_cachet": ("CASE<br>CLOSED<br>NOV 9, 1932", "AFFAIRE<br>CLASSÉE<br>9 NOV. 1932", "CASO<br>CERRADO<br>9 NOV. 1932", "AKTE<br>GESCHLOSSEN<br>9. NOV. 1932", "CASO<br>CHIUSO<br>9 NOV. 1932", "CASO<br>ENCERRADO<br>9 NOV. 1932"),

    # --- D10, le bon de reparation
    "b_titre": ("Repair order", "Bon de réparation", "Orden de reparación", "Reparaturauftrag", "Ordine di riparazione", "Ordem de conserto"),
    "b_date": ("Workshop, November 2, 1932", "Atelier, 2 novembre 1932", "Taller, 2 de noviembre de 1932", "Werkstatt, 2. November 1932", "Officina, 2 novembre 1932", "Oficina, 2 de novembro de 1932"),
    "b_v": ("Cab No. 19", "Taxi n° 19", "Taxi n.º 19", "Taxi Nr. 19", "Taxi n. 19", "Táxi n.º 19"),
    "b_1": ("Brakes, front and rear, to replace. The pedal goes to the floor.", "Freins avant et arrière, à changer. La pédale va jusqu'au plancher.", "Frenos delanteros y traseros, para cambiar. El pedal baja hasta el suelo.", "Bremsen vorn und hinten, austauschen. Das Pedal geht bis zum Boden durch.", "Freni davanti e dietro, da cambiare. Il pedale arriva fino in fondo.", "Freios dianteiros e traseiros, para trocar. O pedal vai até o assoalho."),
    "b_2": ("Parts, $26. Work, $12.", "Pièces, 26 $. Main-d'œuvre, 12 $.", "Piezas, 26 $. Mano de obra, 12 $.", "Teile 26 $. Arbeit 12 $.", "Pezzi, 26 $. Manodopera, 12 $.", "Peças, 26 $. Mão de obra, 12 $."),
    "b_3": ("Total: $38", "Total : 38 $", "Total: 38 $", "Summe: 38 $", "Totale: 38 $", "Total: 38 $"),
    "b_4": ("Please. It's urgent.", "S'il vous plaît. C'est urgent.", "Por favor. Es urgente.", "Bitte. Es ist dringend.", "Per favore. È urgente.", "Por favor. É urgente."),
    "b_non": ("REFUSED", "REFUSÉ", "RECHAZADO", "ABGELEHNT", "RIFIUTATO", "RECUSADO"),
    "b_non2": ("He can brake sooner. G. H.", "Il n'a qu'à freiner plus tôt. G. H.", "Que frene antes. G. H.", "Soll er eben früher bremsen. G. H.", "Basta che freni prima. G. H.", "É só frear antes. G. H."),

    # --- D11, la photo
    "o_1": ("Danny teaches me to drive. August 1932. N.", "Danny m'apprend à conduire. Août 1932. N.", "Danny me enseña a conducir. Agosto de 1932. N.", "Danny bringt mir das Fahren bei. August 1932. N.", "Danny mi insegna a guidare. Agosto 1932. N.", "Danny me ensina a dirigir. Agosto de 1932. N."),

    # --- D12, la feuille de presence
    "s_titre": ("Strike committee", "Comité de grève", "Comité de huelga", "Streikkomitee", "Comitato di sciopero", "Comitê de greve"),
    "s_date": ("Dot's, back table, Thursday, December 13", "Chez Dot, table du fond, jeudi 13 décembre", "Donde Dot, mesa del fondo, jueves 13 de diciembre", "Bei Dot, hinterster Tisch, Donnerstag, 13. Dezember", "Da Dot, tavolo in fondo, giovedì 13 dicembre", "Na Dot, mesa do fundo, quinta-feira, 13 de dezembro"),
    "s_n": ("Name", "Nom", "Nombre", "Name", "Nome", "Nome"),
    "s_a": ("Arrived", "Arrivée", "Llegada", "Gekommen", "Arrivo", "Chegada"),
    "s_s": ("Signature", "Signature", "Firma", "Unterschrift", "Firma", "Assinatura"),
    "s_jo": ("Jo Marek (for the pie)", "Jo Marek (pour la tarte)", "Jo Marek (por la tarta)", "Jo Marek (wegen des Kuchens)", "Jo Marek (per la torta)", "Jo Marek (pela torta)"),
    "s_bas": ("Everybody stayed until {2310}, when Dot screamed across the street.", "Tout le monde est resté jusqu'à {2310}, quand Dot a crié en face.", "Todos se quedaron hasta las {2310}, cuando Dot gritó enfrente.", "Alle blieben bis {2310} Uhr, als Dot drüben schrie.", "Tutti sono rimasti fino alle {2310}, quando Dot ha gridato di fronte.", "Todos ficaram até {2310}, quando a Dot gritou do outro lado da rua."),

    # --- Les fiches d'empreintes, et ce qui est ecrit sur les objets
    "e_titre": ("FINGERPRINT CARD", "FICHE D'EMPREINTES", "FICHA DE HUELLAS", "FINGERABDRUCKKARTE", "SCHEDA DELLE IMPRONTE", "FICHA DE DIGITAIS"),
    "e_pouce": ("Right thumb", "Pouce droit", "Pulgar derecho", "Rechter Daumen", "Pollice destro", "Polegar direito"),
    "i_caisse": ("DRIVERS' FUND", "CAISSE DES CHAUFFEURS", "FONDO DE LOS TAXISTAS", "KASSE DER FAHRER", "CASSA DEGLI AUTISTI", "FUNDO DOS MOTORISTAS"),
    "i_chien": ("DOG TRACK", "CYNODROME", "CANÓDROMO", "HUNDERENNEN", "CINODROMO", "CANÓDROMO"),
}


def dire(langue):
    """Une fonction qui donne la phrase dans cette langue, avec ses heures : {2130} devient 9:30, 21 h 30, 21:30 ou 21h30."""
    rang = ORDRE.index(langue)

    def heure(hhmm):
        h, m = int(hhmm[:2]), hhmm[2:]
        if langue == "en":
            return f"{(h - 1) % 12 + 1}:{m} {'PM' if h >= 12 else 'AM'}"
        return f"{h} h {m}".replace(" ", "\u00a0") if langue == "fr" else f"{h}h{m}" if langue == "pt" else f"{h}:{m}"

    def phrase(cle):
        import re
        s = re.sub(r"\{(\d{4})\}", lambda m: heure(m[1]), MOTS[cle][rang])
        return re.sub(r" (?=[:;!?»])|(?<=«) ", "\u00a0", s) if langue == "fr" else s

    return phrase, heure


assert all(len(v) == 6 and all(v) for v in MOTS.values()), [k for k, v in MOTS.items() if len(v) != 6]
