# Revisión de palabras (2026-12-18)

Revisadas a mano las palabras que pueden salir como **inicio, fin o solución** (las «comunes»: ~1.700 en es-ES y ~2.500 en en-US).
Las de abajo se han quitado de esos puestos con `excluir_extremos` (`idiomas.json`). **Siguen siendo válidas como paso intermedio**, porque son palabras reales que un jugador puede escribir. Para quitar una del todo (ni como paso) va en `bloqueo`.
Para devolver una palabra, se borra de la lista y se regenera el calendario (`generar.py`, `semilla_sql.py`, subir a Supabase).

## Español (es-ES)
- Delicadas (sexo, cuerpo, drogas, insultos, grupos étnicos o religiosos, conflictos): pito rabo pipi homo moro coca opio gaza droga porro semen orgia orina pezon utero tanga sexys meado mamon perra judas judio judia gueto mason islam indio
- Raras como reto (extranjerismos, nombres propios, formas verbales con pronombre o poco naturales): rain true tell home gray bren veer rafe tate sato dais daos dalo dele dese elle iros dela crie guie guio ande lave tose pate pepe rafa rene lulu tito mari dina adan maya ejem momo data amame oyeme unete usalo hazla hazle dadle dadme darla darlo daros denle denos dense serle serte daban dabas erais ibais ireis irian irias seais fuere diese sufra muera corra parta huela jugue supon deten estad haced beses cases sueno pario bruno celia dante guido leila luisa lucio pedro ramon roman roque silva weber volvo neron apolo milan japon siria congo andes belen jerez gales force grand dance cross stand clubs rouge voila pelis

## English (en-US)
- Delicate (sexual, bodily, drugs, insults, slurs, religion/politics): babe bong dong dope fart hell hick hobo hump lube lust perv pimp puke shiv wuss nuke barf burp bimbo booby booty booze butch craps fatso fatty feces groin harem jihad kraut loony moron idiot opium pubic queer sissy slave spank swine thong trans urine vomit wench screw sahib pasha
- Odd as a puzzle word (contractions, archaic, British, brands, interjections): gimme lemme innit dunno outta sorta kinda dost hast thee thou thine shalt nigh smurf taser telly lorry bloke pacey laird bonny senor chemo comm baht lire psst hiya dibs biff fink duff shay whit ahem whew ling quid dang ouch phew whee wham yikes howdy golly gosh heck hiya yummy whoa shoo

Pendiente: que una persona nativa de cada país repase la lista (esta revisión la hizo Claude).
