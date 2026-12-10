<!-- @component Fragment negatywny: komentarze w komponencie ponad limit i zakomentowany znacznik (AGENTS). -->
<script lang="ts">
  let count = $state(0);
  // count = 0;
</script>

<!--
  Pierwsza linia treści.
  Druga linia treści.
  Trzecia linia treści.
  Czwarta linia treści.
-->
<button onclick={() => (count += 1)}>{count}</button>
<!-- <p>{count}</p> -->
