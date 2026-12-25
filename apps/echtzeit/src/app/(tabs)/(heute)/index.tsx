import { router } from 'expo-router';
import { Platform, Pressable, Switch, Text, View } from 'react-native';

import { GlasKnopf } from '@/components/glas';
import { Knopf } from '@/components/knopf';
import { Seite } from '@/components/seite';
import { SYMBOLE, Zeichen } from '@/components/zeichen';
import { Zeitblock } from '@/components/zeitblock';
import { kategorie, useFarben, zahlen } from '@/lib/gestaltung';
import { useJetzt } from '@/lib/jetzt';
import { dauerText, gleicherTag, lerne, plane, uhrzeit } from '@/lib/modell';
import { aktionen, gemessen, useZustand } from '@/lib/zustand';

const VIERTEL = 15 * 60_000;

export default function Heute() {
  const f = useFarben();
  const { aufgaben, laeuft, ziel: gespeichertesZiel } = useZustand();
  const jetzt = useJetzt(10_000);

  const modell = lerne(aufgaben);
  const offen = aufgaben.filter((a) => a.gebraucht === undefined);
  const erledigt = aufgaben.filter((a) => a.erledigtAm !== undefined && gleicherTag(a.erledigtAm, jetzt));
  // Eine Zielzeit gilt nur für den Tag, an dem sie gesetzt wurde.
  const ziel = gespeichertesZiel !== null && gleicherTag(gespeichertesZiel, jetzt) ? gespeichertesZiel : undefined;
  const plan = plane(offen, modell, jetzt, (a) => gemessen(a, laeuft, jetzt), ziel);
  const zuKnapp = (plan.puffer ?? 0) < 0;
  const gelernt = modell.gesamt.anzahl >= 3;
  const neu = () => router.push('/aufgabe');

  return (
    <Seite titel="Heute" onNeu={neu}>
      {offen.length === 0 ? (
        <View style={{ gap: 14 }}>
          <Text style={{ color: f.text, fontSize: 22, lineHeight: 28, fontWeight: '600' }}>
            {erledigt.length ? 'Alles erledigt.' : 'Was steht heute an?'}
          </Text>
          <Text style={{ color: f.leise, fontSize: 17, lineHeight: 24 }}>
            Schätze, wie lange eine Aufgabe dauert, und starte den Timer. Echtzeit merkt sich den Unterschied und plant deinen nächsten Tag mit der Zeit, die du wirklich brauchst.
          </Text>
          <Knopf titel="Aufgabe hinzufügen" onPress={neu} />
          {aufgaben.length === 0 && <Knopf art="leise" titel="Mit Beispieldaten ansehen" onPress={aktionen.beispieleLaden} />}
        </View>
      ) : (
        <>
          <View style={{ gap: 6 }}>
            <Text style={{ color: f.leise, fontSize: 17 }}>{ziel === undefined || zuKnapp ? 'Wirklich fertig um' : 'Spätestens anfangen um'}</Text>
            <Text selectable style={[zahlen, { color: f.text, fontSize: 76, lineHeight: 82, fontWeight: '600', letterSpacing: -2 }]}>
              {uhrzeit(ziel === undefined || zuKnapp ? plan.ende : plan.start)}
            </Text>
            {ziel === undefined ? (
              <Text style={{ color: f.leise, fontSize: 17, lineHeight: 24 }}>
                {gelernt
                  ? `Nach deiner Schätzung wäre es ${uhrzeit(plan.endeNachGefuehl)}. Wahrscheinlich wird es zwischen ${uhrzeit(plan.frueh)} und ${uhrzeit(plan.spaet)}.`
                  : 'Das ist noch deine eigene Schätzung. Nach drei gemessenen Aufgaben rechnet Echtzeit mit deinem Tempo.'}
              </Text>
            ) : (
              <Text style={{ color: zuKnapp ? f.warnung : f.leise, fontSize: 17, lineHeight: 24 }}>
                {zuKnapp
                  ? `Das reicht nicht bis ${uhrzeit(ziel)}: Dir fehlen ${dauerText(-plan.puffer!)} Fang jetzt an oder streich etwas.`
                  : `Dir bleiben bis dahin noch ${dauerText(plan.puffer!)}`}
              </Text>
            )}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
            <Text style={{ flex: 1, color: f.text, fontSize: 17 }}>Fertig bis</Text>
            {ziel !== undefined && (
              <>
                <GlasKnopf label="15 Minuten früher" onPress={() => aktionen.setzeZiel(ziel - VIERTEL)}>
                  <Zeichen name={SYMBOLE.minus} farbe={f.text} />
                </GlasKnopf>
                <Text style={[zahlen, { color: f.text, fontSize: 20, fontWeight: '600' }]}>{uhrzeit(ziel)}</Text>
                <GlasKnopf label="15 Minuten später" onPress={() => aktionen.setzeZiel(ziel + VIERTEL)}>
                  <Zeichen name={SYMBOLE.plus} farbe={f.text} />
                </GlasKnopf>
              </>
            )}
            <Switch
              accessibilityLabel="Zielzeit verwenden"
              value={ziel !== undefined}
              trackColor={{ true: f.akzent, false: f.schiene }}
              {...(Platform.OS === 'web' && { thumbColor: '#FFFFFF', activeThumbColor: '#FFFFFF' })}
              onValueChange={(an) => aktionen.setzeZiel(an ? zielVorschlag(plan.ende, jetzt) : null)}
            />
          </View>

          <View style={{ gap: 8 }}>
            {plan.bloecke.map((b) => (
              <Zeitblock
                key={b.aufgabe.id}
                block={b}
                laeuft={laeuft?.id === b.aufgabe.id}
                angefangen={b.aufgabe.gemessenMs > 0}
                onOeffnen={() => router.push({ pathname: '/aufgabe', params: { id: b.aufgabe.id } })}
              />
            ))}
            <Text style={[zahlen, { color: f.leise, fontSize: 15, fontWeight: '600' }]}>{uhrzeit(plan.ende)}</Text>
          </View>
        </>
      )}

      {erledigt.length > 0 && (
        <View style={{ gap: 4 }}>
          <Text role="heading" style={{ color: f.text, fontSize: 20, fontWeight: '600', paddingBottom: 4 }}>Heute erledigt</Text>
          {erledigt.map((a) => (
            <Pressable key={a.id} accessibilityRole="button" accessibilityHint="Gemessene Zeit korrigieren"
              onPress={() => router.push({ pathname: '/aufgabe', params: { id: a.id } })}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
              <Zeichen name={kategorie(a.kategorie).symbol} farbe={f.leise} />
              <Text numberOfLines={1} style={{ flex: 1, color: f.text, fontSize: 17 }}>{a.titel}</Text>
              <Text style={[zahlen, { color: f.leise, fontSize: 15 }]}>{a.gebraucht} statt {a.schaetzung} Min.</Text>
            </Pressable>
          ))}
        </View>
      )}
    </Seite>
  );
}

/** Nächste Viertelstunde nach dem realistischen Ende, aber noch heute */
function zielVorschlag(ende: number, jetzt: number): number {
  const spaetestens = new Date(jetzt).setHours(23, 45, 0, 0);
  return Math.min(Math.ceil(ende / VIERTEL) * VIERTEL + VIERTEL, spaetestens);
}
