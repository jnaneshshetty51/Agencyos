import { registerRootComponent } from 'expo';
import { ExpoRoot } from 'expo-router';

// @ts-ignore
const requireContext = require.context('./app');

export function App() {
    return <ExpoRoot context={ requireContext } />;
}

registerRootComponent(App);
