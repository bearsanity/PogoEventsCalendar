import { Box, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { ExternalLink } from './ExternalLink';

const linkStyles = {
  color: 'white',
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
  _hover: { color: 'go.yellow' },
} as const;

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap={2} textAlign={{ base: 'center', md: 'left' }}>
      <Heading as="h2" size="md" color="go.yellow" mb={1}>
        {title}
      </Heading>
      {children}
    </Stack>
  );
}

function FooterText({ children }: { children: ReactNode }) {
  return (
    <Text fontSize="sm" color="whiteAlpha.900">
      {children}
    </Text>
  );
}

export function Footer() {
  return (
    <Box
      as="footer"
      id="site-footer"
      bgGradient="to-r"
      gradientFrom="go.tealNight"
      gradientTo="#0b2a4a"
      borderTopWidth="4px"
      borderTopColor="go.yellow"
      color="white"
      px={8}
      py={8}
      mt={8}
      scrollMarginTop={4}
    >
      <Box maxW="1200px" mx="auto">
        <Flex
          justify="center"
          direction={{ base: 'column', md: 'row' }}
          gap={{ base: 8, md: 24 }}
          mb={8}
        >
          <FooterColumn title="Contact">
            <FooterText>
              <ExternalLink href="https://github.com/bearsanity" {...linkStyles}>
                GitHub
              </ExternalLink>
            </FooterText>
            <FooterText>
              <ExternalLink href="https://linkedin.com/in/james-sweeney-304905206" {...linkStyles}>
                LinkedIn
              </ExternalLink>
            </FooterText>
            <FooterText>Discord: bear0826</FooterText>
          </FooterColumn>
          <FooterColumn title="Credits">
            <FooterText>
              Event information from{' '}
              <ExternalLink href="https://leekduck.com/" {...linkStyles}>
                Leek Duck
              </ExternalLink>
            </FooterText>
            <FooterText>
              Event data from{' '}
              <ExternalLink href="https://github.com/bigfoott/ScrapedDuck" {...linkStyles}>
                ScrapedDuck
              </ExternalLink>
            </FooterText>
            <FooterText>
              Calendar by{' '}
              <ExternalLink href="https://fullcalendar.io/" {...linkStyles}>
                FullCalendar
              </ExternalLink>
            </FooterText>
          </FooterColumn>
        </Flex>
        <Text fontSize="xs" color="whiteAlpha.800" maxW="800px" mx="auto" mb={4} textAlign="center">
          This website is not officially affiliated with Pokémon GO and is intended to fall under
          Fair Use doctrine, similar to any other informational site such as a wiki. Pokémon and its
          trademarks are ©1995-2025 Nintendo, Creatures, and GAMEFREAK. All images and names owned
          and trademarked by Nintendo, Niantic, The Pokémon Company, and GAMEFREAK are property of
          their respective owners.
        </Text>
        <Text fontSize="sm" color="whiteAlpha.900" textAlign="center">
          <ExternalLink href="https://opensource.org/licenses/MIT" {...linkStyles}>
            MIT License
          </ExternalLink>{' '}
          © 2025
        </Text>
      </Box>
    </Box>
  );
}
