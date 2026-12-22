import './landing.css';
import { mountFullscreen } from './fullscreen';
import { mountChannels } from './sections/channels';
import { mountDownload } from './sections/download';
import { mountHero } from './sections/hero';
import { mountRemote } from './sections/remote';
import { mountSteps } from './sections/steps';
import { mountThemes } from './sections/themes';

mountFullscreen();
mountRemote();
mountHero();
mountSteps();
mountChannels();
mountThemes();
void mountDownload();
