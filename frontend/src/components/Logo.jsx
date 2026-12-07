// StudyForge logo: the full logo, or the small emblem + name for the top bar
import logo from '../assets/logo.png';
import emblem from '../assets/emblem.png';

export default function logo({ size = 'small' }) {
  if ( size === 'large' ) {
    return <img className='logo-large' src={logo} alt='StudyForge' />;
  }
  return (
    <span className='logo-small'>
      <img src={emblem} alt='' />
      <span>StudyForge</span>
    </span>
  );
}
