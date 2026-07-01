import { useState } from 'react';
import { StyleSheet, TextInput, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTracking } from '@/context/TrackingContext';
import { useTheme } from '@/hooks/use-theme';
import { BottomTabInset, Spacing, WebColor } from '@/constants/theme';

export default function MapScreen() {
  const { soldier } = useTracking();
  const theme = useTheme();
  const telemetry = soldier?.telemetry;
  const hasLocation = telemetry?.lat != null && telemetry?.lon != null;

  const [destLat, setDestLat] = useState('');
  const [destLon, setDestLon] = useState('');
  const [destination, setDestination] = useState<{ lat: number; lon: number } | null>(null);

  const region = hasLocation
    ? { latitude: telemetry!.lat, longitude: telemetry!.lon, latitudeDelta: 0.01, longitudeDelta: 0.01 }
    : { latitude: 17.4225, longitude: 78.4535, latitudeDelta: 0.05, longitudeDelta: 0.05 };

  function handleSetDest() {
    const lat = parseFloat(destLat);
    const lon = parseFloat(destLon);
    if (!isNaN(lat) && !isNaN(lon)) {
      setDestination({ lat, lon });
    }
  }

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: WebColor.slate950 }}>
      {/* Destination input bar - matching web map header style */}
      <View style={{ backgroundColor: WebColor.slate100, borderBottomWidth: 1, borderBottomColor: WebColor.slate300, paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <SymbolView name="mappin" size={16} tintColor={WebColor.slate700} />
        <ThemedText type="heading" webColor={WebColor.slate800} trackingWidest style={{ fontSize: 12, flex: 1 }}>
          DESTINATION
        </ThemedText>
        <ThemedText type="smBold" webColor={WebColor.emerald500}>
          {hasLocation ? 'FIX' : 'NO FIX'}
        </ThemedText>
      </View>

      {/* Map Container - matching web: border-slate-300 rounded-xl overflow-hidden shadow-xl */}
      <View style={{ margin: 8, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: WebColor.slate300, flex: 1, backgroundColor: WebColor.slate100 }}>
        <View style={{ backgroundColor: WebColor.slate100, borderBottomWidth: 1, borderBottomColor: WebColor.slate300, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <SymbolView name="map" size={14} tintColor={WebColor.slate700} />
            <ThemedText type="heading" webColor={WebColor.slate800} trackingWidest style={{ fontSize: 12 }}>
              LIVE MAP
            </ThemedText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <ThemedText type="sm" webColor={WebColor.slate600} style={{ fontSize: 10 }}>
              OpenStreetMap feed
            </ThemedText>
            <ThemedText type="smBold" webColor={WebColor.emerald500}>
              {hasLocation ? 'ONLINE 1/1' : 'OFFLINE 0/1'}
            </ThemedText>
          </View>
        </View>

        <MapView style={{ flex: 1 }} region={region} showsUserLocation={false} mapType="standard">
          {hasLocation && (
            <Marker coordinate={{ latitude: telemetry!.lat, longitude: telemetry!.lon }} pinColor={WebColor.emerald500} title="You" />
          )}
          {destination && (
            <Marker coordinate={{ latitude: destination.lat, longitude: destination.lon }} pinColor={WebColor.red500} title="Destination" />
          )}
        </MapView>

        {/* Tactical overlay - matching web exactly */}
        <View style={{ position: 'absolute', top: 50, left: 8, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.25)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6 }}>
          <ThemedText type="smBold" webColor={WebColor.emerald700} trackingWidest style={{ fontSize: 10 }}>TACTICAL LAYER</ThemedText>
          <ThemedText type="sm" webColor={WebColor.slate700} style={{ fontSize: 10 }}>Realtime soldier positions</ThemedText>
        </View>

        {/* Legend overlay */}
        <View style={{ position: 'absolute', top: 50, right: 8, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 1, borderColor: WebColor.slate300, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: WebColor.emerald500 }} />
            <ThemedText type="sm" webColor={WebColor.slate700} style={{ fontSize: 10 }}>ONLINE</ThemedText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: WebColor.red500 }} />
            <ThemedText type="sm" webColor={WebColor.slate700} style={{ fontSize: 10 }}>OFFLINE</ThemedText>
          </View>
        </View>

        {/* Grid reference */}
        <View style={{ position: 'absolute', bottom: 8, left: 8, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 1, borderColor: WebColor.slate300, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6 }}>
          <ThemedText type="sm" webColor={WebColor.slate700} style={{ fontSize: 10 }}>
            GRID REF : {telemetry?.lat?.toFixed(4) ?? '17.4225'}, {telemetry?.lon?.toFixed(4) ?? '78.4535'}
          </ThemedText>
        </View>

        {/* Live indicator */}
        <View style={{ position: 'absolute', bottom: 8, right: 8, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 1, borderColor: WebColor.slate300, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6 }}>
          <ThemedText type="smBold" webColor={WebColor.emerald600} style={{ fontSize: 10 }}>
            {hasLocation ? 'LIVE' : 'NO FIX'}
          </ThemedText>
        </View>
      </View>

      {/* Coordinate controls - matching web coordinate panel */}
      <View style={{ backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, padding: 12, marginHorizontal: 8, marginBottom: 8, gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            style={{ flex: 1, backgroundColor: WebColor.slate800, borderWidth: 1, borderColor: WebColor.slate700, borderRadius: 8, padding: 8, color: WebColor.white, fontSize: 13, fontFamily: 'monospace' }}
            placeholder="Dest Lat"
            placeholderTextColor={WebColor.slate500}
            value={destLat}
            onChangeText={setDestLat}
            keyboardType="decimal-pad"
          />
          <TextInput
            style={{ flex: 1, backgroundColor: WebColor.slate800, borderWidth: 1, borderColor: WebColor.slate700, borderRadius: 8, padding: 8, color: WebColor.white, fontSize: 13, fontFamily: 'monospace' }}
            placeholder="Dest Lon"
            placeholderTextColor={WebColor.slate500}
            value={destLon}
            onChangeText={setDestLon}
            keyboardType="decimal-pad"
          />
          <Pressable onPress={handleSetDest} style={{ backgroundColor: WebColor.emerald500, paddingHorizontal: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center' }}>
            <ThemedText type="smBold" webColor={WebColor.white}>SET</ThemedText>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <ThemedText type="mono" webColor={WebColor.slate400} style={{ fontSize: 11 }}>
            LAT: {telemetry?.lat?.toFixed(6) ?? '--'}
          </ThemedText>
          <ThemedText type="mono" webColor={WebColor.slate400} style={{ fontSize: 11 }}>
            LON: {telemetry?.lon?.toFixed(6) ?? '--'}
          </ThemedText>
        </View>
        {destination && (
          <ThemedText type="mono" webColor={WebColor.slate400} style={{ fontSize: 10, textAlign: 'center' }}>
            DEST: {destination.lat.toFixed(6)} / {destination.lon.toFixed(6)}
          </ThemedText>
        )}
      </View>
    </SafeAreaView>
  );
}
