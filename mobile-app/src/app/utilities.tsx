import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing, WebColor } from '@/constants/theme';

function Calculator() {
  const [display, setDisplay] = useState('');
  const [result, setResult] = useState('');

  function handlePress(val: string) {
    if (val === 'C') { setDisplay(''); setResult(''); return; }
    if (val === '=') {
      try {
        const r = Function(`"use strict"; return (${display})`)();
        setResult(String(r));
      } catch { setResult('Error'); }
      return;
    }
    setDisplay((p) => p + val);
  }

  const buttons = [
    ['7','8','9','/'],
    ['4','5','6','*'],
    ['1','2','3','-'],
    ['C','0','.','+'],
    ['='],
  ];

  return (
    <View style={styles.calcContainer}>
      <ThemedText type="label" webColor={WebColor.emerald500}>TACTICAL CALCULATOR</ThemedText>
      <View style={styles.calcDisplayWrap}>
        <TextInput
          style={[styles.calcDisplay, { color: WebColor.white }]}
          value={display}
          editable={false}
          placeholder="0"
          placeholderTextColor={WebColor.slate500}
        />
        {result ? (
          <ThemedText type="mono" webColor={WebColor.emerald500} style={{ textAlign: 'right', paddingRight: Spacing.one }}>
            = {result}
          </ThemedText>
        ) : null}
      </View>
      {buttons.map((row, i) => (
        <View key={i} style={styles.calcRow}>
          {row.map((btn) => (
            <Pressable
              key={btn}
              style={({ pressed }) => [
                styles.calcBtn,
                { backgroundColor: WebColor.slate800, opacity: pressed ? 0.7 : 1 },
                btn === '=' && { flex: 2, backgroundColor: WebColor.emerald500 },
                btn === 'C' && { backgroundColor: 'rgba(239,68,68,0.2)' },
              ]}
              onPress={() => handlePress(btn)}
            >
              <ThemedText style={[styles.calcBtnText, btn === 'C' && { color: WebColor.red500 }]}>{btn}</ThemedText>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

interface Contact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

function EmergencyContacts() {
  const [contacts, setContacts] = useState<Contact[]>([
    { id: '1', name: 'Base Camp', phone: '911', relation: 'Command' },
  ]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('');

  function addContact() {
    if (!name.trim() || !phone.trim()) return;
    setContacts((prev) => [...prev, { id: Date.now().toString(), name: name.trim(), phone: phone.trim(), relation: relation.trim() }]);
    setName(''); setPhone(''); setRelation('');
  }

  function deleteContact(id: string) {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <View style={styles.contactsContainer}>
      <ThemedText type="label" webColor={WebColor.emerald500}>EMERGENCY CONTACTS</ThemedText>

      {contacts.map((c) => (
        <View key={c.id} style={styles.contactItem}>
          <SymbolView name="person.fill" size={16} tintColor={WebColor.blue500} />
          <View style={{ flex: 1 }}>
            <ThemedText type="smBold" webColor={WebColor.white}>{c.name}</ThemedText>
            <ThemedText type="sm" webColor={WebColor.slate500}>{c.phone} · {c.relation}</ThemedText>
          </View>
          <Pressable onPress={() => deleteContact(c.id)} style={styles.deleteBtn}>
            <SymbolView name="trash.fill" size={14} tintColor={WebColor.red500} />
          </Pressable>
        </View>
      ))}

      <ThemedText type="label" webColor={WebColor.emerald500} style={{ marginTop: Spacing.two }}>ADD CONTACT</ThemedText>
      <TextInput
        style={[styles.contactInput, { color: WebColor.white, borderColor: WebColor.slate700, backgroundColor: WebColor.slate800 }]}
        placeholder="Name" placeholderTextColor={WebColor.slate500} value={name} onChangeText={setName}
      />
      <TextInput
        style={[styles.contactInput, { color: WebColor.white, borderColor: WebColor.slate700, backgroundColor: WebColor.slate800 }]}
        placeholder="Phone" placeholderTextColor={WebColor.slate500} value={phone} onChangeText={setPhone} keyboardType="phone-pad"
      />
      <TextInput
        style={[styles.contactInput, { color: WebColor.white, borderColor: WebColor.slate700, backgroundColor: WebColor.slate800 }]}
        placeholder="Relation" placeholderTextColor={WebColor.slate500} value={relation} onChangeText={setRelation}
      />
      <Pressable onPress={addContact} style={({ pressed }) => [styles.addBtn, { opacity: pressed ? 0.8 : 1 }]}>
        <SymbolView name="plus.circle.fill" size={16} tintColor="#fff" />
        <ThemedText style={{ color: '#fff', fontWeight: '700' }}>ADD</ThemedText>
      </Pressable>
    </View>
  );
}

export default function UtilitiesScreen() {
  const [tab, setTab] = useState<'calculator' | 'contacts'>('calculator');

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <SymbolView name="wrench.fill" size={20} tintColor={WebColor.emerald500} />
        <ThemedText type="heading" webColor={WebColor.white} trackingWidest>FIELD UTILITIES</ThemedText>
      </View>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.sosSection}>
          <Pressable style={({ pressed }) => [styles.sosButton, { opacity: pressed ? 0.9 : 1 }]}>
            <SymbolView name="antenna.radiowaves.left.and.right" size={64} tintColor={WebColor.white} />
          </Pressable>
          <ThemedText type="title" webColor={WebColor.red500} trackingWidest fontBlack style={{ marginBottom: Spacing.two }}>EMERGENCY SOS</ThemedText>
          <ThemedText type="sm" webColor="rgba(248,113,113,0.8)" style={{ textAlign: 'center' }}>Broadcasts exact coordinates to all devices on the mesh network instantly.</ThemedText>
        </View>

        <View style={styles.quickTools}>
          <Pressable
            style={({ pressed }) => [styles.quickBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={() => setTab('calculator')}
          >
            <SymbolView name="function" size={32} tintColor={WebColor.blue500} />
            <ThemedText type="smBold" trackingWidest style={{ fontSize: 12 }}>CALCULATOR</ThemedText>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.quickBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={() => setTab('contacts')}
          >
            <SymbolView name="phone.fill" size={32} tintColor={WebColor.yellow400} />
            <ThemedText type="smBold" trackingWidest style={{ fontSize: 12 }}>CONTACTS</ThemedText>
          </Pressable>
        </View>

        {tab === 'calculator' ? <Calculator /> : <EmergencyContacts />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WebColor.slate950, paddingHorizontal: Spacing.three, paddingBottom: BottomTabInset + Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.two },
  scroll: { gap: Spacing.four, paddingBottom: Spacing.six },
  sosSection: { backgroundColor: 'rgba(69,10,10,0.2)', borderWidth: 1, borderColor: 'rgba(220,38,38,0.5)', borderRadius: 12, padding: Spacing.five, alignItems: 'center', justifyContent: 'center' },
  sosButton: { width: 160, height: 160, backgroundColor: '#dc2626', borderRadius: 80, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.four, shadowColor: 'rgba(220,38,38,0.4)', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 50, elevation: 10 },
  quickTools: { flexDirection: 'row', gap: Spacing.three },
  quickBtn: { flex: 1, backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, padding: Spacing.four, borderRadius: 12, alignItems: 'center', gap: Spacing.two },
  calcContainer: { backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, padding: 16, gap: Spacing.two },
  calcDisplayWrap: { backgroundColor: WebColor.slate950, borderRadius: Spacing.two, padding: Spacing.two },
  calcDisplay: { fontSize: 24, fontWeight: '700', textAlign: 'right', paddingVertical: Spacing.two },
  calcRow: { flexDirection: 'row', gap: Spacing.one },
  calcBtn: { flex: 1, paddingVertical: Spacing.three, borderRadius: Spacing.two, alignItems: 'center' },
  calcBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  contactsContainer: { backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, padding: 16, gap: Spacing.two },
  contactItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.two, borderRadius: Spacing.two, gap: Spacing.two },
  deleteBtn: { padding: Spacing.one },
  contactInput: { borderWidth: 1, borderRadius: Spacing.two, padding: Spacing.two, fontSize: 14 },
  addBtn: { backgroundColor: WebColor.emerald500, paddingVertical: Spacing.two, borderRadius: Spacing.two, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: Spacing.one },
});
