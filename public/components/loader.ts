import loader from '~/svg/loader.svg?raw'

export default function Loader() {
  return /* html */ `<div style="display: flex; align-items: center;">
    <div class="animate-spin" style="color: magenta; height: 24px; width: 24px;">
        ${loader}
    </div>
  </div>`
}
