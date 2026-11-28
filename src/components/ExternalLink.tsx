import { Link, VisuallyHidden, type LinkProps } from '@chakra-ui/react';

/** A link that opens in a new tab without giving the new page access to this one. */
export function ExternalLink({ children, ...props }: LinkProps) {
  return (
    <Link target="_blank" rel="noopener noreferrer" {...props}>
      {children}
      <VisuallyHidden> (opens in a new tab)</VisuallyHidden>
    </Link>
  );
}
