import {
  Box,
  Collapsible,
  Flex,
  Heading,
  HStack,
  IconButton,
  Image,
  Link,
  Stack,
} from '@chakra-ui/react';
import { useState } from 'react';
import { LuMenu, LuX } from 'react-icons/lu';
import bearLogo from '../assets/bear.png';
import { ColorModeButton } from './ColorModeButton';
import { ExternalLink } from './ExternalLink';

const navLinkStyles = {
  color: 'white',
  fontWeight: 'medium',
  px: 3,
  py: 2,
  borderRadius: 'md',
  textDecoration: 'none',
  _hover: { bg: 'whiteAlpha.200', color: 'brand.accent', textDecoration: 'none' },
} as const;

function NavLinks() {
  return (
    <>
      <ExternalLink href="https://pokemongo.com/" {...navLinkStyles}>
        Pokémon GO
      </ExternalLink>
      <Link href="#site-footer" {...navLinkStyles}>
        Contact
      </Link>
    </>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <Box
      as="header"
      bgGradient="to-r"
      gradientFrom="#1a237e"
      gradientTo="#0d47a1"
      boxShadow="0 4px 15px rgba(0, 0, 0, 0.3)"
    >
      <Collapsible.Root open={menuOpen} onOpenChange={(e) => setMenuOpen(e.open)}>
        <Flex maxW="1400px" mx="auto" px={{ base: 4, md: 8 }} py={2} align="center" gap={4}>
          <Link href="#top" display="flex" alignItems="center" gap={3} textDecoration="none">
            <Image
              src={bearLogo}
              alt="White polar bear on all fours, facing left. Developer logo."
              boxSize="44px"
            />
            <Heading as="h1" size="lg" color="brand.accent" fontWeight="bold">
              PoGo Calendar
            </Heading>
          </Link>

          <HStack as="nav" aria-label="Main" gap={1} ms="auto" hideBelow="md">
            <NavLinks />
            <ColorModeButton />
          </HStack>

          <HStack ms="auto" gap={1} hideFrom="md">
            <ColorModeButton />
            <Collapsible.Trigger asChild>
              <IconButton
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-controls="mobile-nav"
                variant="ghost"
                color="white"
                _hover={{ bg: 'whiteAlpha.200' }}
              >
                {menuOpen ? <LuX /> : <LuMenu />}
              </IconButton>
            </Collapsible.Trigger>
          </HStack>
        </Flex>

        <Collapsible.Content id="mobile-nav" hideFrom="md">
          <Stack as="nav" aria-label="Main" px={4} pb={3} gap={1}>
            <NavLinks />
          </Stack>
        </Collapsible.Content>
      </Collapsible.Root>
    </Box>
  );
}
