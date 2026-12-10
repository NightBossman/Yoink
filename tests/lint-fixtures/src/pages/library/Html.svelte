<!-- @component Fragment negatywny: surowy HTML wstawiony znacznikiem Svelte poza rendererem Markdowna (AGENTS). -->
<script lang="ts">
  let { markdown }: { markdown: string } = $props();
</script>

<article>{@html markdown}</article>
