<script lang="ts">
  import type { PhotoSlot } from '../lib/types';

  let { selected, onclose }: { selected: PhotoSlot | null; onclose: () => void } = $props();
  let dialog: HTMLDialogElement;

  $effect(() => {
    if (selected && dialog && !dialog.open) dialog.showModal();
    if (!selected && dialog?.open) dialog.close();
  });
</script>

<dialog bind:this={dialog} {onclose} aria-labelledby="artwork-title">
  <button class="close" onclick={() => dialog.close()}>关闭 ×</button>
  {#if selected}
    <h2 id="artwork-title">{selected.artwork.title}</h2>
    <p>{selected.artwork.artist} · {selected.width} × {selected.height} cm</p>
    <img src={selected.artwork.imageUrl} alt={selected.artwork.title} />
    <a href={selected.artwork.sourceUrl} target="_blank" rel="noopener noreferrer"
      >查看作品来源 ↗</a
    >
  {/if}
</dialog>

<style>
  dialog {
    border: 0;
    background: #faf8ef;
    padding: 24px;
    max-width: 90vw;
    width: 620px;
    color: #46513e;
    box-shadow: 0 20px 80px #0005;
  }
  dialog::backdrop {
    background: #28352acc;
  }
  img {
    display: block;
    max-width: 100%;
    max-height: 65vh;
    margin: 15px auto;
  }
  .close {
    float: right;
  }
  h2 {
    font:
      24px Georgia,
      'SimSun',
      serif;
  }
  a {
    color: #687957;
    font-size: 12px;
  }
  @media print {
    dialog {
      display: none;
    }
  }
</style>
