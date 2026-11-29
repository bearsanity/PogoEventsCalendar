import { Alert, Button, Center, Spinner, Text, VStack } from '@chakra-ui/react';

export function LoadingView() {
  return (
    <Center py={16} role="status" aria-live="polite">
      <VStack gap={3}>
        <Spinner size="xl" color="brand.accent" borderWidth="4px" />
        <Text color="app.muted">Loading events…</Text>
      </VStack>
    </Center>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Alert.Root status="error" role="alert" borderRadius="xl" alignItems="center">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>Couldn’t load the events.</Alert.Title>
        <Alert.Description>{message} Check your connection and try again.</Alert.Description>
      </Alert.Content>
      <Button onClick={onRetry} colorPalette="red" variant="solid" size="sm" ms="auto">
        Retry
      </Button>
    </Alert.Root>
  );
}
