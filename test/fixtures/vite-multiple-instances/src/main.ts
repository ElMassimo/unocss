import 'uno:admin.css'
import 'uno:public.css'

// @unocss-include
const html = String.raw

document.querySelector<HTMLDivElement>('#admin')!.innerHTML = html`
  <div class="text-red font-bold admin-special">
    Admin Section
  </div>
`

document.querySelector<HTMLDivElement>('#public')!.innerHTML = html`
  <div class="text-blue text-lg public-special">
    Public Section
  </div>
`
