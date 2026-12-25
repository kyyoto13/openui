import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Blatt } from '@/components/blatt';
import { GlasKnopf } from '@/components/glas';
import { Knopf } from '@/components/knopf';
import { SYMBOLE, Zeichen } from '@/components/zeichen';
import { tippen } from '@/lib/haptik';
import { KATEGORIEN, kategorie, useFarben, zahlen } from '@/lib/gestaltung';
import { dauerText, lerne, realistisch, type KategorieId } from '@/lib/modell';
import { aktionen, useZustand } from '@/lib/zustand';

const VORGABEN = [10, 20, 30, 45, 60, 90];

export default function AufgabeBlatt() {
  const f = useFarben();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { aufgaben } = useZustand();
  const alt = aufgaben.find((a) => a.id === id);
  const [titel, setTitel] = useState(alt?.titel ?? '');
  const [kat, setKat] = useState<KategorieId>(alt?.kategorie ?? 'arbeit');
  const [schaetzung, setSchaetzung] = useState(alt?.schaetzung ?? 30);
  const [gebraucht, setGebraucht] = useState<number | undefined>(alt?.gebraucht);

  const modell = lerne(aufgaben);
  const echt = realistisch(schaetzung, kat, modell);
  const erledigt = alt?.gebraucht !== undefined;
  const zu = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const sichern = () => {
    const name = titel.trim();
    if (!name) return;
    tippen();
    if (!alt) aktionen.hinzufuegen(name, kat, schaetzung);
    else {
      aktionen.bearbeiten(alt.id, { titel: name, kategorie: kat, schaetzung });
      if (erledigt) aktionen.bearbeiten(alt.id, { gebraucht });
      else if (gebraucht !== undefined) aktionen.abschliessen(alt.id, gebraucht);
    }
    zu();
  };

  return (
    <Blatt onZu={zu}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Text role="heading" style={{ flex: 1, color: f.text, fontSize: 22, fontWeight: '700' }}>{alt ? 'Aufgabe bearbeiten' : 'Neue Aufgabe'}</Text>
        <GlasKnopf label="Schließen" onPress={zu}>
          <Zeichen name={SYMBOLE.zu} farbe={f.text} />
        </GlasKnopf>
      </View>

      <TextInput
        accessibilityLabel="Name der Aufgabe"
        placeholder="Was hast du vor?"
        placeholderTextColor={f.leise}
        value={titel}
        onChangeText={setTitel}
        onSubmitEditing={sichern}
        autoFocus={!alt}
        returnKeyType="done"
        style={{ minHeight: 52, borderRadius: 16, paddingHorizontal: 16, fontSize: 17, outlineColor: f.akzent, color: f.text, backgroundColor: f.feld }}
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {KATEGORIEN.map((k) => {
          const an = k.id === kat;
          return (
            <Pressable key={k.id} accessibilityRole="radio" accessibilityState={{ checked: an }} aria-checked={an} onPress={() => { tippen(); setKat(k.id); }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: an ? k.farbe : f.feld }}>
              <Zeichen name={k.symbol} farbe={an ? '#FFFFFF' : f.text} groesse={18} />
              <Text style={{ color: an ? '#FFFFFF' : f.text, fontSize: 15, fontWeight: '600' }}>{k.name}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: 12 }}>
        <Regler titel="Deine Schätzung" wert={schaetzung} setze={setSchaetzung} schritt={5} />
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {VORGABEN.map((m) => (
            <Pressable key={m} accessibilityRole="button" accessibilityLabel={`${m} Minuten`} onPress={() => { tippen(); setSchaetzung(m); }}
              style={{ flex: 1, minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: m === schaetzung ? f.akzent : f.feld }}>
              <Text style={[zahlen, { color: m === schaetzung ? f.aufAkzent : f.text, fontSize: 16, fontWeight: '600' }]}>{m}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {!erledigt && gebraucht === undefined && (
        <View style={{ gap: 3 }}>
          <Text style={{ color: f.text, fontSize: 20, fontWeight: '600' }}>Realistisch: {dauerText(echt)}</Text>
          <Text style={{ color: f.leise, fontSize: 15, lineHeight: 21 }}>{begruendung(kat, modell.je[kat].anzahl, modell.gesamt.anzahl)}</Text>
        </View>
      )}

      {gebraucht !== undefined && <Regler titel="Hat gedauert" wert={gebraucht} setze={setGebraucht} schritt={gebraucht > 20 ? 5 : 1} />}

      {alt && gebraucht === undefined && (
        <Knopf art="leise" titel="Zeit ohne Timer nachtragen"
          onPress={() => setGebraucht(Math.max(1, Math.round(alt.gemessenMs / 60_000) || schaetzung))} />
      )}

      <Knopf
        titel={!alt ? 'Aufgabe hinzufügen' : !erledigt && gebraucht !== undefined ? 'Als erledigt sichern' : 'Änderungen sichern'}
        onPress={sichern}
        gesperrt={!titel.trim()}
      />

      {alt && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {!erledigt && (
            <>
              <GlasKnopf label="Nach oben verschieben" onPress={() => aktionen.verschieben(alt.id, -1)}>
                <Zeichen name={SYMBOLE.hoch} farbe={f.text} />
              </GlasKnopf>
              <GlasKnopf label="Nach unten verschieben" onPress={() => aktionen.verschieben(alt.id, 1)}>
                <Zeichen name={SYMBOLE.runter} farbe={f.text} />
              </GlasKnopf>
            </>
          )}
          <View style={{ flex: 1 }} />
          <Knopf art="warnung" titel="Löschen" onPress={() => { aktionen.loeschen(alt.id); zu(); }} />
        </View>
      )}
    </Blatt>
  );
}

function begruendung(kat: KategorieId, inKategorie: number, gesamt: number): string {
  if (gesamt === 0) return 'Noch ohne Messung. Hier steht vorerst deine eigene Schätzung.';
  if (inKategorie === 0) return `Zu ${kategorie(kat).name} gibt es noch keine Messung. Gerechnet wird mit deinem Durchschnitt.`;
  return `Gelernt aus ${inKategorie === 1 ? 'einer Messung' : `${inKategorie} Messungen`} bei ${kategorie(kat).name}.`;
}

function Regler({ titel, wert, setze, schritt }: { titel: string; wert: number; setze: (n: number) => void; schritt: number }) {
  const f = useFarben();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Text style={{ flex: 1, color: f.text, fontSize: 17 }}>{titel}</Text>
      <GlasKnopf label={`${titel} verringern`} onPress={() => { tippen(); setze(Math.max(schritt, wert - schritt)); }}>
        <Zeichen name={SYMBOLE.minus} farbe={f.text} />
      </GlasKnopf>
      <Text style={[zahlen, { minWidth: 72, textAlign: 'center', color: f.text, fontSize: 18, fontWeight: '600' }]}>{wert} Min.</Text>
      <GlasKnopf label={`${titel} erhöhen`} onPress={() => { tippen(); setze(Math.min(600, wert + schritt)); }}>
        <Zeichen name={SYMBOLE.plus} farbe={f.text} />
      </GlasKnopf>
    </View>
  );
}
