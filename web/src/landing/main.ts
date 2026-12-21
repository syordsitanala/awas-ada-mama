import './landing.css';
import { mountChannels } from './sections/channels';
import { mountDownload } from './sections/download';
import { mountHero } from './sections/hero';
import { mountRemote } from './sections/remote';
import { mountSteps } from './sections/steps';
import { mountThemes } from './sections/themes';

mountRemote();
mountHero();
mountSteps();
mountChannels();
mountThemes();
void mountDownload();
