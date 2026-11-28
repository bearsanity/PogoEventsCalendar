import { IconButton } from '@chakra-ui/react';
import { LuMoon, LuSun } from 'react-icons/lu';
import { useColorMode } from '../theme/useColorMode';

export function ColorModeButton() {
  const { colorMode, toggleColorMode } = useColorMode();
  const next = colorMode === 'dark' ? 'light' : 'dark';
  return (
    <IconButton
      onClick={toggleColorMode}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      variant="ghost"
      color="white"
      _hover={{ bg: 'whiteAlpha.200', color: 'brand.accent' }}
      size="sm"
    >
      {colorMode === 'dark' ? <LuSun /> : <LuMoon />}
    </IconButton>
  );
}
