import { Buffer } from "buffer";
(globalThis as any).Buffer = (globalThis as any).Buffer || Buffer;

import React, { useState } from "react";
import { StatusBar, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { registerRootComponent } from "expo";
import { ShareIntentProvider } from "expo-share-intent";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { AppLoadingScreen } from "./src/components/AppLoadingScreen";

function App() {
  const [loading, setLoading] = useState(true);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <ShareIntentProvider>
        <View style={{ flex: 1 }}>
          <AppNavigator />
          {loading && <AppLoadingScreen onLoaded={() => setLoading(false)} />}
        </View>
      </ShareIntentProvider>
    </SafeAreaProvider>
  );
}

registerRootComponent(App);

export default App;
