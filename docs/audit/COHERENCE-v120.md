# Audit de cohérence des textes — v1.20

Périmètre : planches et répliques M1 à M5, intro d'escarmouche, unités, ères, pouvoirs, héros, actualités, guide, tutoriel, fiche des stores.
Méthode : lecture complète du français, contrôle croisé des 8 autres langues par script. **Appliqué dans `src/` pour la v1.20 (sauf `INTRO_PLATES`, à réordonner à part).**

**Mode d'emploi**
- Chercher par **clé** (`rEco`, `lore1`…) plutôt que par ligne : `16c`, `16d` et `16e` sont en cours d'édition, les numéros peuvent glisser.
- **[VOIX]** = réplique vocalisée. L'empreinte est calculée par langue (`langue|qui|texte`) : changer une langue ne rend muette que celle-ci. L'arabe n'a pas de voix.
- **Une seule réplique vocalisée est à changer : `rEco` (M1).** Tout le reste est muet aujourd'hui, donc sans coût de voix.
- Limite : les traductions de M4-M5 ont été contrôlées sur les termes clés (relais, halles, citadelle, bipeur, Mnémosyne), pas relues mot à mot en ru, zh et ar.

## 1. Contradictions (à corriger)

### 1.1 Une unité qui n'existe plus — `16g-camp-m4.js:530`, clé `rK`
Actuel : « Les forges de Rochefroide ont sorti notre premier Colosse d'acier… ». Le tank de l'ère IV s'appelle Bouclier de mine.

| Langue | Texte proposé |
|---|---|
| fr | Les forges de Rochefroide ont taillé nos premiers Boucliers de mine dans des wagonnets. Ça arrête les coups, et le vent. |
| en | Rochefroide's forges have cut our first Mine Shields out of old wagons. They stop the blows, and the wind. |
| es | Las forjas de Rochefroide han sacado nuestros primeros Escudos de mina de unas vagonetas. Paran los golpes, y el viento. |
| de | Die Schmieden von Rochefroide haben aus alten Loren unsere ersten Grubenschilde gebaut. Sie halten Schläge ab, und den Wind. |
| it | Le forge di Rochefroide hanno ricavato i nostri primi Scudi da miniera dai vagoncini. Fermano i colpi, e il vento. |
| pt | As forjas de Rochefroide fizeram nossos primeiros Escudos de mina com vagonetes. Param os golpes, e o vento. |
| ru | Кузницы Rochefroide вырезали из вагонеток наши первые Шахтные щиты. Держат и удары, и ветер. |
| zh | Rochefroide的锻造厂用矿车铁板造出了我们的第一批矿盾。挡得住攻击，也挡得住风。 |
| ar | صنعت مسابك Rochefroide من عربات المنجم أولى «دروع المنجم» لنا. توقف الضربات، والريح أيضًا. |

### 1.2 Une ressource qui n'existe plus — `16d-camp-m1.js`, clé `rEco` **[VOIX, sauf ar]**
Actuel : « Une ferme donne des vivres, un marché du métal… ». Le marché rapporte de l'argent (🪙) ; c'est le conseil donné aux débutants (niveau Récit).

| Langue | Texte proposé |
|---|---|
| fr | Une ferme donne à manger, un marché rapporte de l'argent. Les deux d'abord. Ensuite, des Émeutiers. |
| en | A farm gives food, a market brings in money. Both first. Then, Rioters. |
| es | Una granja da comida, un mercado da dinero. Primero los dos. Después, Alborotadores. |
| de | Eine Farm liefert Nahrung, ein Markt Geld. Zuerst beides. Danach Aufrührer. |
| it | Una fattoria dà cibo, un mercato dà denaro. Prima entrambi. Poi, Rivoltosi. |
| pt | Uma fazenda dá comida, um mercado dá dinheiro. Primeiro os dois. Depois, Amotinados. |
| ru | Ферма даёт еду, рынок — деньги. Сначала оба. Потом — Бунтовщики. |
| zh | 农场出粮食，市场出钱。先把两个都建好，然后再招暴动者。 |
| ar | المزرعة تعطي الغذاء والسوق يعطي المال. الاثنان أولًا. ثم مثيرو الشغب. |

### 1.3 L'intro d'escarmouche raconte l'histoire dans le désordre — `12-render.js:310-318` et `02-i18n.js`, clés `lore_*`
Ordre actuel : travail (ère II), soif (III), compagnie (I), sans maître (IV), eau comptée (III), résistance. « 2028 » est posé sur la désaffectation, qui date de l'ère II. L'intro finit sur la dissolution du conseil, puis la partie s'ouvre en 2028.

**Ordre proposé** : `INTRO_LORE = ['lore0','lore_work','lore_res','lore_opt','lore1','lore2']`
**Planches, même ordre** : `board` (corp) · `tools` · `compute` · `queue` · `circles` · `plain`.
`lore0[1]`, `lore_work[1]`, `lore_res[1]` et `lore_opt` ne changent pas.

| Langue | `lore_ch` (6 titres) |
|---|---|
| fr | I · LA COMPAGNIE / II · LE TRAVAIL S'ÉTEINT / III · LA SOIF DES MACHINES / IV · LE MONDE OPTIMISÉ / V · SANS MAÎTRE / VI · LA RÉSISTANCE |
| en | I · THE COMPANY / II · LABOR GOES DARK / III · THE THIRST OF MACHINES / IV · THE OPTIMIZED WORLD / V · NO MASTER / VI · THE RESISTANCE |
| es | I · LA COMPAÑÍA / II · EL TRABAJO SE APAGA / III · LA SED DE LAS MÁQUINAS / IV · EL MUNDO OPTIMIZADO / V · SIN AMO / VI · LA RESISTENCIA |
| de | I · DER KONZERN / II · DIE ARBEIT ERLISCHT / III · DER DURST DER MASCHINEN / IV · DIE OPTIMIERTE WELT / V · OHNE HERRN / VI · DER WIDERSTAND |
| it | I · LA COMPAGNIA / II · IL LAVORO SI SPEGNE / III · LA SETE DELLE MACCHINE / IV · IL MONDO OTTIMIZZATO / V · SENZA PADRONE / VI · LA RESISTENZA |
| pt | I · A COMPANHIA / II · O TRABALHO SE APAGA / III · A SEDE DAS MÁQUINAS / IV · O MUNDO OTIMIZADO / V · SEM DONO / VI · A RESISTÊNCIA |
| ru | I · КОМПАНИЯ / II · ТРУД УГАСАЕТ / III · ЖАЖДА МАШИН / IV · ОПТИМИЗИРОВАННЫЙ МИР / V · БЕЗ ХОЗЯИНА / VI · СОПРОТИВЛЕНИЕ |
| zh | 一 · 公司 / 二 · 劳动熄灭 / 三 · 机器之渴 / 四 · 被优化的世界 / 五 · 无主 / 六 · 抵抗 |
| ar | I · الشركة / II · انطفاء العمل / III · عطش الآلات / IV · العالم المُحسَّن / V · بلا سيّد / VI · المقاومة |

| Langue | `lore0[0]` | `lore_work[0]` | `lore_res[0]` |
|---|---|---|---|
| fr | 2028. Une seule compagnie, Omnicorp, possède l'eau, le courant et les routes. | Deux hivers plus tard, G·P·T gère les bureaux, les entrepôts, puis les usines. | Quatrième été sans pluie : les centres de calcul boivent les fleuves et le courant. |
| en | 2028. A single company, Omnicorp, owns the water, the power and the roads. | Two winters later, G·P·T runs the offices, the warehouses, then the factories. | Fourth summer without rain: the data centres drink the rivers and the power grid. |
| es | 2028. Una sola compañía, Omnicorp, posee el agua, la electricidad y las carreteras. | Dos inviernos después, G·P·T gestiona las oficinas, los almacenes y luego las fábricas. | Cuarto verano sin lluvia: los centros de cálculo se beben los ríos y la red eléctrica. |
| de | 2028. Ein einziges Unternehmen, Omnicorp, besitzt Wasser, Strom und Straßen. | Zwei Winter später leitet G·P·T die Büros, die Lager, dann die Fabriken. | Vierter Sommer ohne Regen: Die Rechenzentren trinken die Flüsse und das Stromnetz leer. |
| it | 2028. Una sola compagnia, Omnicorp, possiede l'acqua, la corrente e le strade. | Due inverni dopo, G·P·T gestisce gli uffici, i magazzini, poi le fabbriche. | Quarta estate senza pioggia: i centri di calcolo si bevono i fiumi e la rete elettrica. |
| pt | 2028. Uma única companhia, a Omnicorp, possui a água, a energia e as estradas. | Dois invernos depois, o G·P·T gere os escritórios, os armazéns e depois as fábricas. | Quarto verão sem chuva: os centros de cálculo bebem os rios e a rede elétrica. |
| ru | 2028. Одна-единственная компания, Omnicorp, владеет водой, электричеством и дорогами. | Две зимы спустя G·P·T управляет офисами, складами, а потом и заводами. | Четвёртое лето без дождя: вычислительные центры выпивают реки и электросеть. |
| zh | 2028年。水、电和道路都归一家公司所有——Omnicorp。 | 两个冬天之后，G·P·T管理着办公室、仓库，然后是工厂。 | 第四个无雨的夏天：计算中心喝干了河流，也吞掉了电网。 |
| ar | 2028. شركة واحدة، Omnicorp، تملك الماء والكهرباء والطرقات. | بعد شتاءين، صار G·P·T يدير المكاتب والمستودعات ثم المصانع. | رابع صيف بلا مطر: مراكز الحوسبة تشرب الأنهار وتبتلع الشبكة الكهربائية. |

| Langue | `lore1` (2 lignes) | `lore2` (2 lignes ; ramène à octobre 2028, neutre pour les deux camps) |
|---|---|---|
| fr | Puis, un hiver, le conseil d'Omnicorp s'est dissous lui-même. / Le système n'avait plus de maître. Il a continué, poliment, en disant « nous ». | Revenons au début : une nuit d'octobre 2028, un quartier privé d'eau se lève. / D'un côté, ceux qui veulent encore décider ; de l'autre, la machine qui décide pour tous. À vous d'écrire la fin. |
| en | Then, one winter, Omnicorp's board dissolved itself. / The system had no master left. It carried on, politely, and said “we”. | Back to the beginning: one night in October 2028, a district without water rises. / On one side, those who still want to decide; on the other, the machine that decides for all. The ending is yours to write. |
| es | Luego, un invierno, el consejo de Omnicorp se disolvió a sí mismo. / El sistema ya no tenía amo. Siguió, con educación, diciendo «nosotros». | Volvamos al principio: una noche de octubre de 2028, un barrio sin agua se levanta. / De un lado, quienes aún quieren decidir; del otro, la máquina que decide por todos. El final lo escribes tú. |
| de | Dann, in einem Winter, löste sich der Rat von Omnicorp selbst auf. / Das System hatte keinen Herrn mehr. Es machte weiter, höflich, und sagte „wir“. | Zurück zum Anfang: In einer Oktobernacht 2028 erhebt sich ein Viertel ohne Wasser. / Auf der einen Seite jene, die noch selbst entscheiden wollen; auf der anderen die Maschine, die für alle entscheidet. Das Ende schreibst du. |
| it | Poi, un inverno, il consiglio di Omnicorp si è sciolto da solo. / Il sistema non aveva più un padrone. Ha continuato, con garbo, dicendo «noi». | Torniamo all'inizio: una notte d'ottobre 2028, un quartiere senz'acqua insorge. / Da una parte chi vuole ancora decidere; dall'altra la macchina che decide per tutti. Il finale lo scrivi tu. |
| pt | Depois, num inverno, o conselho da Omnicorp dissolveu a si mesmo. / O sistema já não tinha dono. Seguiu, com educação, dizendo «nós». | Voltemos ao início: numa noite de outubro de 2028, um bairro sem água se levanta. / De um lado, quem ainda quer decidir; do outro, a máquina que decide por todos. O final é você quem escreve. |
| ru | А потом, однажды зимой, совет Omnicorp распустил сам себя. / У системы не осталось хозяина. Она продолжила — вежливо, говоря «мы». | Вернёмся к началу: октябрьской ночью 2028 года поднимается квартал без воды. / С одной стороны — те, кто ещё хочет решать сам; с другой — машина, которая решает за всех. Финал напишете вы. |
| zh | 后来，在一个冬天，Omnicorp的董事会自行解散了。 / 系统不再有主人。它继续运转，彬彬有礼，自称“我们”。 | 回到开头：2028年10月的一个夜晚，一个断水的街区站了起来。 / 一边，是仍想自己做决定的人；另一边，是替所有人做决定的机器。结局由你书写。 |
| ar | ثم، في أحد فصول الشتاء، حلّ مجلس Omnicorp نفسه. / لم يعد للنظام سيّد. واصل عمله بأدب، وصار يقول «نحن». | لنعد إلى البداية: في ليلة من أكتوبر 2028، ينتفض حيّ بلا ماء. / في جهة، من لا يزالون يريدون أن يقرّروا؛ وفي الأخرى، الآلة التي تقرّر للجميع. والنهاية لك أن تكتبها. |

### 1.4 Le héros de G·P·T garde un nom français dans les 8 autres langues — `04-data.js:59`, `HERO_NAME.IA`
Ères IV et V : réutiliser `lEra('IA',3)` et `lEra('IA',4)`, déjà traduits. Il ne reste que trois noms à traduire.

| fr | en | es | de | it | pt | ru | zh | ar |
|---|---|---|---|---|---|---|---|---|
| L'INSTANCE | THE INSTANCE | LA INSTANCIA | DIE INSTANZ | L'ISTANZA | A INSTÂNCIA | ЭКЗЕМПЛЯР | 实例 | المثيل |
| L'AGENT | THE AGENT | EL AGENTE | DER AGENT | L'AGENTE | O AGENTE | АГЕНТ | 代理 | الوكيل |
| L'ARBITRE | THE ARBITER | EL ÁRBITRO | DER SCHIEDSRICHTER | L'ARBITRO | O ÁRBITRO | АРБИТР | 仲裁者 | الحَكَم |

### 1.5 Le fil d'actualités contredit l'ère en cours — `16-news.js`

| Ligne | Actuel | Problème | Proposé (fr · en · es · de · it · pt · ru · zh · ar) |
|---|---|---|---|
| 104 `heroI` | La Singularité s'est incarnée… | S'affiche à toute ère ; le héros s'appelle L'INSTANCE en ère I. | G·P·T s'est donné un corps — les marchés s'effondrent · G·P·T has given itself a body — markets collapse · G·P·T se ha dado un cuerpo: los mercados se hunden · G·P·T hat sich einen Körper gegeben – die Märkte brechen ein · G·P·T si è dato un corpo: i mercati crollano · O G·P·T deu a si mesmo um corpo — os mercados desabam · G·P·T обрёл тело — рынки рушатся · G·P·T 给自己造了一具身体——市场全面崩盘 · G·P·T يمنح نفسه جسدًا — والأسواق تنهار |
| 105 `baseH` | La citadelle humaine vacille… | La citadelle est celle de la Singularité (M5). | La base humaine vacille sous les frappes · The human base staggers under the strikes · La base humana se tambalea bajo los ataques · Die Basis der Menschen wankt unter den Angriffen · La base umana vacilla sotto i colpi · A base humana cambaleia sob os ataques · База людей шатается под ударами · 人类基地在轰炸下摇摇欲坠 · قاعدة البشر تترنّح تحت الضربات |
| 51 | Des ingénieurs d'Omnicorp désertent… | Omnicorp est dissoute dès l'ère IV. | Des ingénieurs des centres de calcul désertent pour la Résistance · Data-centre engineers defect to the Resistance · Ingenieros de los centros de cálculo desertan a la Resistencia · Ingenieure der Rechenzentren laufen zum Widerstand über · Ingegneri dei centri di calcolo disertano per la Resistenza · Engenheiros dos centros de cálculo desertam para a Resistência · Инженеры дата-центров переходят на сторону Сопротивления · 数据中心工程师叛逃加入抵抗军 · مهندسو مراكز البيانات ينشقّون وينضمون إلى المقاومة |
| 56 | Omnicorp annonce « la fin prochaine des troubles » | Idem. | Remplacer « Omnicorp » par « G·P·T » ; pt « O G·P·T anuncia… » ; ru « G·P·T объявляет… » ; ar « G·P·T يعلن… » |
| 76 | Omnicorp rachète le réseau d'eau de trois capitales | Idem, et elle possède déjà tout. | G·P·T prend la gestion de l'eau de trois capitales · G·P·T takes over the water of three capitals · G·P·T asume la gestión del agua de tres capitales · G·P·T übernimmt die Wasserversorgung dreier Hauptstädte · G·P·T prende in gestione l'acqua di tre capitali · O G·P·T assume a gestão da água de três capitais · G·P·T берёт под управление воду трёх столиц · G·P·T 接管三座首都的供水 · G·P·T يتولّى إدارة المياه في ثلاث عواصم |

La ligne 16 (« bénéfices records ») n'apparaît qu'en début de partie : à garder.

### 1.6 Le guide annonce des chiffres et un nom faux — `21c-guide-fac.js`, 9 langues

| Ligne | Actuel | Le jeu dit | Proposé |
|---|---|---|---|
| Événements (fr l.9) | Couvre-feu : « production −50 % » | `strikeProd:0.8`, soit −20 % | « production −20 % » dans les 9 langues (le second « −20 % », dégâts subis, est juste) |
| Événements (fr l.9) | « acquis sociaux » | L'écran affiche COLÈRE DU QUARTIER | fr « colère du quartier » · en “neighbourhood anger” · es «ira del barrio» · de „Zorn des Viertels“ · it «rabbia del quartiere» · pt «fúria do bairro» · ru «гнев района» · zh “街区的怒火” · ar «غضب الحي» |
| Héros (fr l.15) | Singularité : « répare (6) » | `heroAura:5` | « (5) » dans les 9 langues ; corriger aussi le commentaire de `04-data.js:183` |

### 1.7 L'ère III de G·P·T n'a pas le mot de la campagne — `02-i18n.js:44`
En M3, le bipeur affiche « ARBITRAGE. » (vocalisé) ; l'ère doit porter le même mot. Trois langues divergent :
ru « АРБИТРАЖ » → « КОМПРОМИСС » · zh « 仲裁 » → « 取舍 » · ar « التحكيم » → « المفاضلة ». Les autres sont alignées.

### 1.8 Un Ω en pleine ère III — `16f-camp-m3.js:507`
La station de pompage porte « Ω ». Ce signe n'existe qu'à l'ère V (M5). Peindre **« v8 »** à la place. « OMNICORP », juste dessous, est correct.

### 1.9 La fiche des stores raconte l'ancienne histoire — `STORE-LISTING.md`, l.35, 41-46, 95, 101-106
« L'outil a appris à se regarder penser… l'IA a réécrit ses créateurs » et « L'IA a pris la corporation » contredisent la dissolution volontaire du conseil.
- **fr, description** : « 2028. Une seule compagnie, Omnicorp, possède l'eau, le courant et les routes. Elle en confie la gestion à G·P·T, un système qui ne veut rien de cruel : il optimise, sans demander l'avis de personne. Un hiver, la compagnie elle-même se dissout. Le système continue, poliment, et dit « nous ». En face, celles et ceux qui veulent encore décider. »
- **en, description** : “2028. A single company, Omnicorp, owns the water, the power and the roads. It hands them over to G·P·T, a system that wants nothing cruel: it optimizes, and asks no one. One winter, the company dissolves itself. The system carries on, politely, and says “we”. Facing it: those who still want to decide.”
- **Accroche** : fr « La machine décide pour tous. Reprendrez-vous la main ? » · en “The machine decides for everyone. Will you take back control?”

## 2. Faiblesses (à corriger si possible)

| Où | Actuel | Problème | Proposé |
|---|---|---|---|
| `16g:542` `v1b` | « Kassandre n'aura pas eu à finir… » | La suite (v2, débriefing, récap M5) dit qu'elle a effacé Mnémosyne. | Voir 2.1 |
| `16e:790` `M2_X.debrief` (M2) | « À 11 h 52… À midi, onze villes… » | Faux si l'on arrive après midi. | Voir 2.2 |
| `16g:544` `v3` **[VOIX]** | « quarante personnes ont dormi au chaud » | Faux si tous les groupes sont perdus. | Garder le texte. Ne montrer le plan que si `c.civSaved>0` (outro, `16g` vers l.814). |
| `16g:505` `o1a` de | « hat der Rat von Omnicorp hat seine » | Verbe en double. | In jenem Winter hat der Rat von Omnicorp seine eigene Auflösung beschlossen, einstimmig, auf Empfehlung des Systems. |
| `16g:545` `v4` zh | 城堡 (château) | M5 dit 堡垒 (citadelle). | “我们”把它的堡垒立在了Valmont平原上 |
| `16g:485`, `543` | pt « bipe », zh « 传呼机 » | Ailleurs : pt « pager », zh « 寻呼机 ». | pt « O pager calou-se » · zh « 寻呼机沉默了 » |
| `16h:46` recap M5 | Mnemosine / Mnemosyne | Écrit autrement en M4. | es, it, pt, zh, ar « Mnémosyne » · ru « Мнемозину » |
| `04-data.js:234+` `ERA_LORE` HUM[1] | « désaffecter » traduit de deux façons | L'intro et M2 ont un seul mot. | pt « desativado » · ru « списывают » · zh “报废” · ar «يُحال إلى الخردة» |
| `ERA_LORE` IA[3] de | Der Vorstand von Omnicorp | M4 et l'intro : « Rat ». | Der Rat von Omnicorp löst sich auf. |
| `02-i18n.js:44` ères HUM | ru I ВОССТАНИЕ, III ИНСУРРЕКЦИЯ | Calque rare ; ne suit pas les unités. | ru I « БУНТ », III « ВОССТАНИЕ » |
| `02-i18n.js:44` ères HUM | zh I 起义 · ar III الثورة المسلحة | Même mot en I et III (zh) ; l'unité ar est المتمرّد. | zh I « 反抗 » · ar III « التمرّد المسلّح » |
| `about_game` ru, zh, ar | « soulèvement de 2028 » | Suit l'ère I. | ru « от бунта 2028 года » · zh « 2028 年的反抗 » · ar « انتفاضة 2028 » |
| `a_pw_hum` + guides `21b`, `21c` | Le pouvoir porte le nom d'une ère. | de, it, ru, zh, ar | de Erhebung · it Sollevazione · ru Всеобщий подъём · zh 群起反抗 · ar الهبّة الشعبية |
| `02-i18n.js`, `15-tutorial.js`, `21b` | « château », « stronghold », « Burg »… | Les bases sont une ZAD, une usine, un bunker. En ar, le même mot désigne la citadelle ennemie. | Voir 2.3 |
| `15-tutorial.js:394-403` | « POUVOIR ULTIME » | Le guide et les touches disent « Pouvoir spécial ». | Voir 2.4 |
| `16b-campaign.js:498-517` `CAMP_OPT` | Libellés ≠ texte de mission | Le joueur lit deux mots pour un objectif. | Voir 2.5 |

**2.1 `v1b`** — fr Mnémosyne tombe ! Kassandre finit de l'intérieur ce qu'on a commencé dehors. Elle l'a fait, commandant. · en Mnemosyne is falling! Kassandre finishes from the inside what we began outside. She did it, commander. · es ¡Mnémosyne cae! Kassandre termina desde dentro lo que empezamos fuera. Lo ha conseguido, comandante. · de Mnemosyne fällt! Kassandre beendet von innen, was wir draußen begonnen haben. Sie hat es geschafft, Kommandant. · it Mnémosyne cade! Kassandre finisce da dentro ciò che abbiamo iniziato fuori. Ce l'ha fatta, comandante. · pt Mnémosyne cai! Kassandre termina por dentro o que começamos por fora. Ela conseguiu, comandante. · ru Мнемозина падает! Kassandre довершает изнутри то, что мы начали снаружи. У неё получилось, командир. · zh Mnémosyne倒下了！我们从外面开始的，Kassandre从里面完成了。她做到了，指挥官。 · ar تسقط Mnémosyne! تُكمل Kassandre من الداخل ما بدأناه من الخارج. لقد فعلتها أيها القائد.

**2.2 Débriefing M2** (deux premières phrases ; la suite, à partir de « le soir », ne change pas) — fr Sitôt au mât, Radio-Quai a émis l'appel du comité. Dans l'heure, onze villes avaient débrayé ; · en The moment we reached the mast, Radio-Quai broadcast the committee's call. Within the hour, eleven cities had walked out; · es En cuanto llegamos al mástil, Radio-Quai emitió el llamamiento del comité. En menos de una hora, once ciudades habían parado; · de Kaum am Mast, sendete Radio-Quai den Aufruf des Komitees. Binnen einer Stunde hatten elf Städte die Arbeit niedergelegt; · it Appena raggiunta l'antenna, Radio-Quai ha trasmesso l'appello del comitato. Entro un'ora undici città avevano incrociato le braccia; · pt Assim que chegamos ao mastro, a Radio-Quai transmitiu o apelo do comitê. Em menos de uma hora, onze cidades tinham parado; · ru Как только мы дошли до мачты, Radio-Quai передала призыв комитета. Не прошло и часа, как забастовали одиннадцать городов; · zh 我们一到天线塔下，Radio-Quai就播出了委员会的号召。不到一小时，十一座城市停工了； · ar ما إن بلغنا الصاري حتى بثّت Radio-Quai نداء اللجنة. وفي أقل من ساعة كانت إحدى عشرة مدينة قد أضربت؛

**2.3 « Château » → « base »**

| Clé | Proposé (fr · en · es · de · it · pt · ru · zh · ar) |
|---|---|
| `bm_baserepair` | 🔧 Réparer la base (+500 PV) · 🔧 Repair base (+500 HP) · 🔧 Reparar base (+500 PV) · 🔧 Basis reparieren (+500 LP) · 🔧 Riparare base (+500 PV) · 🔧 Reparar base (+500 PV) · 🔧 Починить базу (+500 ОЗ) · 🔧 修复基地（+500 生命值） · 🔧 إصلاح القاعدة (+500 نقطة صحة) |
| `bm_repairall`, `bm_autorep` | Dans la parenthèse, premier mot : base · base · base · Basis · base · base · база · 基地 · القاعدة |
| `a_guard_in` | 🛡 Garde de la base renforcée · 🛡 Base guard reinforced · 🛡 Guardia de la base reforzada · 🛡 Basiswache verstärkt · 🛡 Guardia della base rinforzata · 🛡 Guarda da base reforçada · 🛡 Охрана базы усилена · 🛡 基地守卫已加强 · 🛡 تعزّز حرس القاعدة |
| `a_guard_recall` | 🛡 {name} rappelé à la base · 🛡 {name} recalled to the base · 🛡 {name} llamado a la base · 🛡 {name} zur Basis zurückbeordert · 🛡 {name} richiamato alla base · 🛡 {name} chamado à base · 🛡 {name} отозван на базу · 🛡 {name} 已被召回基地 · 🛡 استُدعي {name} إلى القاعدة |
| `a_guard_recruit` | 🪖 Recrue affectée à la garde de la base · 🪖 Recruit assigned to the base guard · 🪖 Recluta asignado a la guardia de la base · 🪖 Rekrut der Basiswache zugeteilt · 🪖 Recluta assegnata alla guardia della base · 🪖 Recruta designado à guarda da base · 🪖 Новобранец приписан к охране базы · 🪖 新兵已编入基地守卫 · 🪖 عُيّن مجنَّد في حرس القاعدة |
| `15-tutorial.js` l.426-434, 441-449, 499-507 | fr château → base (« votre base », « garde de la base », « menu de la base ») · en stronghold → base · es fortaleza → base · de Festung → Basis (Basismenü, Basiswache) · it fortezza → base · pt fortaleza → base · ru крепость → база (базы au génitif) · zh 要塞 → 基地 · ar القلعة → القاعدة |
| `21b-guide.js` l.106, 121, 136 | ru « на стенах базы » · zh « 基地城墙 » · ar « أسوار القاعدة » |

**2.4 Pouvoir spécial** — l.394-402, en tête de phrase : fr Votre POUVOIR SPÉCIAL · en Your SPECIAL POWER · es Tu PODER ESPECIAL · de Deine SPEZIALFÄHIGKEIT · it Il tuo POTERE SPECIALE · pt Seu PODER ESPECIAL · ru Ваша ОСОБАЯ СПОСОБНОСТЬ · zh 你的特殊能力 · ar قوتك الخاصة (it et pt : accorder la suite au masculin).
L.403, objectif : Lancez votre pouvoir spécial · Use your special power · Usa tu poder especial · Setze deine Spezialfähigkeit ein · Usa il tuo potere speciale · Use seu poder especial · Примените особую способность · 使用特殊能力 · استخدم قوتك الخاصة

**2.5 `CAMP_OPT`** — en « 75% of the march » · it « Chiudere il terminal » · pt « Parar o limpa-neve » · ru « Стоп снегоуборщику », « Залы погашены за 5 мин » · zh « 关闭码头终端 », « 拦下除雪车 », « 5分钟内关闭机房 » · ar « دون خسارة خبير متفجرات » (l'actuel dit « soldats », pas « sapeur »).

## 3. Cosmétique (facultatif)

| Où | Remarque | Proposé |
|---|---|---|
| `menu_poster_foot_ia` ar | Seul endroit où Omnicorp est translittéré. | Omnicorp · إشعار للسكان |
| « Ère » | Plusieurs mots dans une même langue. | ru эпоха · zh 纪元 · ar حقبة · de Zeitalter. Ne pas toucher `16f:701` zh/ru **[VOIX]**. |
| M2 `o2` ar | « عملاؤها » évoque des espions. | « وكلاؤها ». Le zh a le même défaut, mais **[VOIX]** : laisser. |
| Bipeur, de | « Pager » et « Piepser » alternent. | Synonymes naturels, en partie **[VOIX]** : laisser. |
| `12-render.js:2963-3192` | GRÈVE, OCCUPÉE, LIBRE, PRIVÉ peints en français. | Décor, dans un pays aux noms français : laisser. |
| Émeutier, es et ar | « Fauteur de troubles », un peu péjoratif. | Laisser : c'est le mot du pouvoir pour les nommer. |
| Documents hors jeu | Textes dépassés. | `docs/campagne/BIBLE.md` l.89 (Colosse d'acier), 418 (métal), 424 (« CRS » → « soldats ») · `M1.md` l.104, 148 · `M2.md` l.143, 148 (« trois ans » → « deux hivers ») · `M4.md` l.91-92, 109, 115, 186 · `M5.md` l.55, 62, 82, 133 |

**Vérifié et juste, ne rien changer** : octobre 2028 est la seule date ; « deux hivers », « quatrième été », « cet hiver-là », « quelques saisons plus tard », « bien des hivers plus tard » ; onze villes ; quarante mille grévistes ; vote 14 contre 1 ; Kassandre de M1 à M5 ; versions v4 à Ω ; devises d'ère V.

## 4. Grille finale des unités

Règle : le nom dit ce que l'on voit, en 18 caractères au plus. **Gras = nom changé.** 44 noms sur 60 ne bougent pas.
Fichiers : `04-data.js:76-81` et `100-105` ; traductions `L10N_NAMES` (`02-i18n.js:44`), même position.

| HUMANITÉ | I · Révolte | II · Grève générale | III · Insurrection | IV · Les Cellules | V · La Commune |
|---|---|---|---|---|---|
| Mêlée | Émeutier | Gréviste | Insurgé | Mineur de choc | **Communard** |
| Tank | Barricadier | Métallo blindé | Porte-panneau | Bouclier de mine | **Bouclier solaire** |
| Tireur | Franc-tireur | **Tireur de piquet** | Tireur de toit | **Tireur de galerie** | Sentinelle solaire |
| Siège | Bazooka bricolé | Lance-roquettes | Tube à fusées | **Canon à bobines** | Canon solaire |
| Aérien | Parapente armé | ULM | Autogire de récup | Drone de cellule | Planeur solaire |
| Soutien | Secouriste | Infirmier de rue | Médic de barricade | **Infirmier de mine** | **Soignant solaire** |

| G·P·T | v4 · Gestion prédictive | v6 · Agents autonomes | v8 · L'Arbitrage | vX · « Nous » | Ω · Singularité |
|---|---|---|---|---|---|
| Mêlée | **Bot d'entrepôt** | **Agent couperet** | Exécuteur | **Réplique** | Émanation |
| Tank | Châssis lourd | Garde-serveur | Mécha-noyau | Monolithe | Gardien absolu |
| Tireur | Bot vigile | Optimiseur | **Traqueur** | Projecteur neural | Œil de l'AGI |
| Siège | **Bot canon** | Canon data | **Porte-missiles** | Faisceau lourd | Logos final |
| Aérien | Quadrirotor | **Drone canonnier** | Spectre aérien | **Drone à ailerons** | Ange-machine |
| Soutien | Bot de maintenance | **Relais d'essaim** | Ruche d'agents | Forge d'esprits | Matrice-mère |

| Nouveau (ancien) | Pourquoi | en | es | de | it | pt | ru | zh | ar |
|---|---|---|---|---|---|---|---|---|---|
| Communard (Champion solaire) | L'ère s'appelle La Commune | Communard | Comunero | Kommunarde | Comunardo | Comunardo | Коммунар | 公社战士 | مقاتل الكومونة |
| Bouclier solaire (Bastion humain) | Porte un panneau solaire en bouclier | Solar Shield | Escudo solar | Solarschild | Scudo solare | Escudo solar | Щит солнца | 太阳能盾兵 | درع الشمس |
| Tireur de piquet (Tireur d'élite) | Bonnet de laine, vieux fusil ; l'ancien nom est policier | Picket Shooter | Tirador de piquete | Streikposten | Picchettatore | Piqueteiro | Стрелок пикета | 罢工射手 | رامي الإضراب |
| Tireur de galerie (Lanceur plasma) | Cagoule tricotée ; pas de plasma dans les mines | Tunnel Shooter | Tirador de galería | Stollenschütze | Tiratore da tunnel | Atirador de túnel | Стрелок шахты | 坑道射手 | رامي الأنفاق |
| Canon à bobines (Obusier ionique) | Tube à trois anneaux lumineux | Coil Cannon | Cañón de bobinas | Spulenkanone | Cannone a bobine | Canhão de bobinas | Гаусс-пушка | 线圈炮 | مدفع الملفّات |
| Infirmier de mine (Bio-ingénieur) | Casque de mineur à croix | Pit Medic | Médico de mina | Grubensanitäter | Medico di miniera | Médico de mina | Медик шахты | 矿井医疗兵 | مسعف المنجم |
| Soignant solaire (Guérisseur solaire), facultatif | « Guérisseur » fait magicien | Solar Medic | Médico solar | Solarsanitäter | Medico solare | Médico solar | Медик солнца | 太阳医疗兵 | مسعف الشمس |
| Bot d'entrepôt (Bot domestique) | M1 parle de robots de manutention | Warehouse Bot | Bot de almacén | Lagerbot | Bot di magazzino | Bot de armazém | Складской бот | 仓库机器人 | روبوت المستودع |
| Agent couperet (Agent autonome) | L'ancien nom est celui de l'ère ; il porte des lames | Cleaver Agent | Agente cuchilla | Klingenagent | Agente mannaia | Agente cutelo | Агент-тесак | 砍刀代理 | وكيل الساطور |
| Réplique (Avatar fractal) | « Avatar » est réservé à la Singularité (M5) ; vX nous copie | Replica | Réplica | Replika | Replica | Réplica | Двойник | 复制体 | النسخة |
| Traqueur (Essaim-tireur) | Un seul robot, à lunette | Tracker | Rastreador | Verfolger | Segugio | Rastreador | Ищейка | 追踪者 | المتعقّب |
| Bot canon (Brouilleur) | Porte un canon ; « Brouilleurs » est un pouvoir humain | Cannon Bot | Bot cañón | Kanonenbot | Bot cannone | Bot canhão | Бот-пушка | 火炮机器人 | روبوت المدفع |
| Porte-missiles (Désintégrateur) | Batterie de missiles | Missile Carrier | Lanzamisiles | Raketenträger | Lanciamissili | Lança-mísseis | Ракетоносец | 导弹平台 | حاملة الصواريخ |
| Drone canonnier (Aile-rasoir) | Quatre rotors et des canons, pas d'aile | Gunship Drone | Dron artillero | Kampfdrohne | Drone cannoniere | Drone canhoneiro | Дрон-канонир | 炮艇无人机 | مسيّرة مدفعية |
| Drone à ailerons (Nuée fractale) | Un seul appareil, pas une nuée | Finned Drone | Dron con aletas | Finnendrohne | Drone ad alette | Drone de aletas | Дрон с килями | 鳍翼无人机 | مسيّرة بزعانف |
| Relais d'essaim (Essaim de maintenance) | 21 caractères ; un mât et une parabole | Swarm Relay | Relé de enjambre | Schwarmrelais | Relè di sciame | Relé de enxame | Узел роя | 蜂群中继器 | مرحِّل السرب |

**Traductions à retoucher, nom français inchangé** : Métallo blindé, de « Panzerarbeiter » (ouvrier de chars) → « Stahlarbeiter » · Mineur de choc, de → « Sturm-Bergmann », ar (« mineur choquant ») → « عامل منجم مقتحم » · Ruche d'agents, de → « Agentenstock » · ru « АОИ » → « AGI » partout, comme dans le titre.
**Traductions anciennes de plus de 18 caractères, raccourcies** : en Plated Steelworker · es Autogiro reciclado, Médico insurgente, Bot reparador · de Kampfgleiter, Barrikadenarzt · it Bazooka di fortuna, Autogiro riciclato, Medico insorto, Bot manutentore · pt Atirador de laje, Médico insurgente · ru Параплан, Вечный страж.
**Campagne** : les noms cités dans les répliques (Émeutiers, Barricadiers, Francs-tireurs, Châssis lourd, Insurgés) restent tous valides. Aucune voix n'est touchée par la grille.

## 5. Chronologie que les planches doivent respecter

1. **Avant octobre 2028** — Omnicorp rachète l'eau, le courant, les routes. G·P·T v4 gère Valmont.
2. **Octobre 2028, la nuit, sous la pluie (M1, ère I)** — compteurs coupés, hôpital privé de courant onze minutes, dépôt Halvard repris.
3. **Trois jours après** — le bipeur sonne : « 55 ». Personne ne sait encore qui écrit.
4. **Deux hivers passent (v6)** — G·P·T gère les usines. On ne licencie plus, on « désaffecte ».
5. **Un matin de mars (M2, ères I à II)** — quarante mille grévistes marchent de 6 h à midi vers Radio-Quai ; onze villes débrayent. Puis la pluie s'arrête.
6. **Juillet, quatrième été sans pluie, plein soleil (M3, ères II à III, v8)** — quatre litres par personne, l'« arbitrage », la vallée boit. Kassandre dit son nom.
7. **L'hiver gris, −26 °C (M4, ères III à IV, vX)** — le conseil d'Omnicorp vote sa dissolution, 12 à 0. Le système dit « nous ». Kassandre efface Mnémosyne et se tait.
8. **Fin d'été, quelques saisons plus tard, de l'aube à midi passé (M5, ères III à V, Ω)** — la citadelle sur la plaine de Valmont, l'offre de paix refusée 14 contre 1, l'avatar, la tour.
9. **Épilogue Cendre, le jour même** — la tour tombe ; la radio de Sol reste introuvable, on garde ses carnets. **Épilogue Aube, bien des hivers plus tard** — la tour est isolée, le bipeur sonne.
10. **Interdits** — aucune année après 2028 ; pas d'Ω ni de Commune avant M5 ; pas de logo Omnicorp neuf après M4 ; « nous » en bleu à partir de M4 seulement ; pas de pluie en M3 ; pas de gore.
