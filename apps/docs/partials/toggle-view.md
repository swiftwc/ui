## Overview

You create a toggle with a `toggle-view` and a `label`. Add the `is-on` attribute to start it on.

::::: info &nbsp;

{% example toggle-view/demo-full h-30 %}

:::: details View code {open .mt-0! .rounded-t-none!}

::: code-group

```html [HTML]
<toggle-view is-on>
  <label-view slot="label" title="Vibrate on Ring" system-image="vibrate"></label-view>
  <label-view slot="label" title="Enable vibration when the phone rings"></label-view>
</toggle-view>
```

<<< @/public/examples/toggle-view/demo-full.html{17-20 html:line-numbers}

:::

::::
:::::
