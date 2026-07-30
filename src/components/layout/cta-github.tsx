import { buttonVariants } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { appConfig } from '@/config/app-config';
import { cn } from '@/lib/utils';

export default function CtaGithub() {
  return (
    <a
      aria-label={`View ${appConfig.name} on GitHub`}
      href={appConfig.repositoryUrl}
      rel='noopener noreferrer'
      target='_blank'
      className={cn(
        buttonVariants({ variant: 'ghost', size: 'sm' }),
        'group hidden sm:flex',
        'dark:text-foreground transition-colors duration-300 hover:text-[#24292e] dark:hover:text-yellow-400'
      )}
    >
      <Icons.github className='transition-transform duration-300 group-hover:animate-bounce' />
    </a>
  );
}
