import Image from 'next/image'
import logoLight from '../../public/logo-light-mode.png'
import logoDark from '../../public/logo-dark-mode.png'

export function Logo() {
  return (
    <div className="flex items-center">
      <Image
        src={logoLight}
        alt="Logo"
        width={150}
        className="dark:hidden"
      />
      <Image
        src={logoDark}
        alt="Logo"
        width={150}
        className="hidden dark:block"
      />
    </div>
  )
}
