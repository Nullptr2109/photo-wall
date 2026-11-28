<script lang="ts">
  import PhotoWall from './components/PhotoWall.svelte';
  import ArtworkDialog from './components/ArtworkDialog.svelte';
  import { onMount } from 'svelte';
  import { artworks } from './lib/gallery';
  import {
    initialSlots,
    place,
    overlaps,
    outside,
    type Corner,
    type Direction,
  } from './lib/layout';
  import { exportWallPdf } from './lib/exportPdf';
  import { parseLayout, serializeLayout } from './lib/layoutJson';
  import type { PhotoSlot } from './lib/types';

  const startingSlots = initialSlots();
  let photoSlots = $state<PhotoSlot[]>(startingSlots);
  let activeId = $state<string | null>(startingSlots[0].id);
  let gap = $state(2);
  let ready = $state(false);
  let pending = $state<{ reference: PhotoSlot; corner: Corner; direction: Direction } | null>(null);
  let landscape = $state(true);
  let popupX = $state(0);
  let popupY = $state(0);
  let viewportWidth = $state(0);
  let viewportHeight = $state(0);
  let popupWidth = $state(320);
  let popupHeight = $state(240);
  let draft = $derived(
    pending
      ? place(
          pending.reference,
          pending.corner,
          pending.direction,
          landscape,
          Number.isFinite(gap) && gap >= 0 ? gap : 2,
          photoSlots.length,
        )
      : null,
  );
  let warning = $derived(
    draft
      ? [
          photoSlots.some((s) => overlaps(s, draft!)) ? '与其它框重叠，仍可放置。' : '',
          outside(draft) ? '超出墙面，导出只保留墙内部分。' : '',
        ]
          .filter(Boolean)
          .join(' ')
      : '',
  );
  onMount(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('photo-wall-layout-v1') || 'null');
      if (
        saved &&
        Array.isArray(saved.slots) &&
        saved.slots.every(
          (s: PhotoSlot) =>
            typeof s.id === 'string' &&
            [s.x, s.y, s.width, s.height].every(Number.isFinite) &&
            ((s.width === 10 && s.height === 15) || (s.width === 15 && s.height === 10)) &&
            artworks.some((a) => a.id === s.artwork?.id),
        ) &&
        new Set(saved.slots.map((s: PhotoSlot) => s.id)).size === saved.slots.length
      ) {
        photoSlots = saved.slots.map((s: PhotoSlot) => ({
          ...s,
          artwork: artworks.find((a) => a.id === s.artwork.id)!,
        }));
        gap = Number.isFinite(saved.gap) && saved.gap >= 0 ? saved.gap : 2;
        activeId = photoSlots[0]?.id ?? null;
      }
    } catch {
      status = '无法读取保存布局，已使用中央框。';
    }
    ready = true;
  });
  $effect(() => {
    if (ready) {
      try {
        localStorage.setItem('photo-wall-layout-v1', JSON.stringify({ slots: photoSlots, gap }));
      } catch {
        status = '无法保存布局，本次仍可继续编辑。';
      }
    }
  });
  function reset() {
    photoSlots = initialSlots();
    activeId = photoSlots[0].id;
    pending = null;
  }
  function remove(id: string) {
    photoSlots = photoSlots.filter((s) => s.id !== id);
    activeId = photoSlots.at(-1)?.id ?? null;
    pending = null;
  }
  function confirm() {
    if (!draft) return;
    photoSlots = [...photoSlots, draft];
    activeId = draft.id;
    pending = null;
  }
  let outlineMode = $state(true);
  let showBackground = $state(true);
  let showDimensions = $state(false);
  let selected = $state<PhotoSlot | null>(null);
  let exporting = $state(false);
  let status = $state('');
  let jsonInput: HTMLInputElement;
  let importing = $state(false);

  function exportJson() {
    try {
      const json = serializeLayout(photoSlots, gap);
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = '照片墙布局.json';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status = `已导出 ${photoSlots.length} 个占位框的布局 JSON。`;
    } catch (error) {
      status = `导出失败：${error instanceof Error ? error.message : String(error)}`;
    }
  }

  async function importJson(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    importing = true;
    try {
      const layout = parseLayout(await file.text());
      photoSlots = layout.slots;
      gap = layout.gap;
      activeId = photoSlots[0]?.id ?? null;
      pending = null;
      selected = null;
      outlineMode = true;
      status = `已导入 ${photoSlots.length} 个占位框，替换当前布局。`;
    } catch (error) {
      status = `导入失败，当前布局未更改：${error instanceof Error ? error.message : String(error)}`;
    } finally {
      input.value = '';
      importing = false;
    }
  }

  async function exportPdf() {
    exporting = true;
    status = '正在生成 80 × 60 cm PDF…';
    try {
      await exportWallPdf(photoSlots, { outlineMode, showBackground });
      status = 'PDF 已导出 · 单页 80 × 60 cm · 4000 × 3000 像素';
    } catch (error) {
      status = `导出失败，请重试：${error instanceof Error ? error.message : String(error)}`;
    } finally {
      exporting = false;
    }
  }
</script>

<svelte:window
  bind:innerWidth={viewportWidth}
  bind:innerHeight={viewportHeight}
  onkeydown={(event) => {
    if (event.key === 'Escape') pending = null;
  }}
/>

<header>
  <div class="brand">JARDIN DE LUMIÈRE</div>
  <div class="tiny">PRIVATE COLLECTION / 01</div>
</header>

<main>
  <section class="intro">
    <div>
      <div class="tiny">AN IMPRESSIONIST GARDEN</div>
      <h1>花园里的光</h1>
      <p>把睡莲的静谧、星夜的流动，与花间的诗意，留在一面墙上。</p>
    </div>
    <div class="controls">
      <input
        hidden
        type="file"
        accept=".json,application/json"
        bind:this={jsonInput}
        onchange={importJson}
      />
      <button disabled={importing} title="导入成功后替换当前布局" onclick={() => jsonInput.click()}
        >{importing ? '正在导入…' : '导入 JSON'}</button
      >
      <button onclick={exportJson}>导出 JSON</button>
      <button
        aria-pressed={!outlineMode}
        onclick={() => {
          outlineMode = !outlineMode;
          pending = null;
        }}
      >
        {outlineMode ? '切换图片预览' : '切换边框占位'}
      </button>
      <button
        class:active={showDimensions}
        aria-pressed={showDimensions}
        onclick={() => (showDimensions = !showDimensions)}>查看尺寸</button
      >
      <button
        class:active={showBackground}
        aria-pressed={showBackground}
        onclick={() => (showBackground = !showBackground)}>风景背景</button
      >
      <button disabled={exporting} onclick={exportPdf}
        >{exporting ? '正在导出…' : '导出 PDF ↓'}</button
      >
    </div>
  </section>
  <p class="export-status" role="status" aria-live="polite">{status}</p>
  {#if outlineMode}
    <div class="editor-tools">
      <label>新框间距 <input type="number" min="0" step="0.1" bind:value={gap} /> cm</label>
      <button onclick={reset}>{photoSlots.length ? '重置为中央框' : '添加中央框'}</button>
      <span>选中框后点击方向按钮添加。布局自动保存在本机。</span>
    </div>
    {#if pending}
      <div
        class="placement"
        role="region"
        aria-label="占位框操作"
        bind:clientWidth={popupWidth}
        bind:clientHeight={popupHeight}
        style:left={`${Math.max(8, Math.min(popupX + 8, viewportWidth - popupWidth - 8))}px`}
        style:top={`${Math.max(8, Math.min(popupY + 8, viewportHeight - popupHeight - 8))}px`}
      >
        <strong>添加照片</strong>
        <button class:active={landscape} aria-pressed={landscape} onclick={() => (landscape = true)}
          >横框 15 × 10</button
        >
        <button
          class:active={!landscape}
          aria-pressed={!landscape}
          onclick={() => (landscape = false)}>竖框 10 × 15</button
        >
        <button onclick={confirm} disabled={!Number.isFinite(gap) || gap < 0}>确认放置</button>
        <button onclick={() => (pending = null)}>取消</button>
        <span role="status">{warning || `间距 ${gap ?? '—'} cm；虚线框为预放置位置。`}</span>
      </div>
    {/if}
    <div class="slot-list" aria-label="占位框操作">
      {#each photoSlots as slot, i (slot.id)}<button
          class:active={activeId === slot.id}
          onclick={() => {
            activeId = slot.id;
            pending = null;
          }}>框 {i + 1}</button
        >{/each}
    </div>
  {/if}
  <div class="stage">
    <p class="mode-label">
      {outlineMode
        ? '手动布局 · 红框表示重叠或超出墙面，仍可放置'
        : '图片预览 · 部分作品重复用于展示排布'}
    </p>
    <div class="ruler">← ───────── 80 cm ───────── →</div>
    <PhotoWall
      slots={photoSlots}
      {outlineMode}
      {showBackground}
      {showDimensions}
      {activeId}
      {draft}
      onselect={(slot) => {
        if (outlineMode) {
          activeId = slot.id;
          pending = null;
        } else selected = slot;
      }}
      ondelete={remove}
      onadd={(reference, corner, direction, event) => {
        activeId = reference.id;
        const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
        popupX = event.detail === 0 ? rect.right : event.clientX;
        popupY = event.detail === 0 ? rect.bottom : event.clientY;
        pending = { reference, corner, direction };
      }}
    />
  </div>
  <section class="notes">
    <div>
      <b>01 / 让画作呼吸</b>
      <p>
        80 × 60 cm 横向画墙，{photoSlots.length} 个照片位置。以中央竖框为起点，通过角旁方向按钮自由添加横框或竖框。删除不会移动其它框。
      </p>
    </div>
    <div>
      <b>02 / 两种尺寸，一种节奏</b>
      <p>
        横幅 15 × 10 cm，竖幅 10 × 15 cm。尺寸为照片外缘；完整保留原画比例，差异处透明显示背景。
      </p>
    </div>
    <div>
      <b>03 / 光落在花间</b>
      <p>
        以原画无人物的天空与草地片段拼接背景，柔化色彩。默认仅打印风景与浅色边框。PDF
        跟随当前模式；贴照片请导出边框模式，并按实际大小 100% 打印。
      </p>
    </div>
  </section>
  <footer>
    <span>MONET · VAN GOGH · MUCHA</span><span>屏幕等比预览 · 实物尺寸以 cm 标注为准</span>
  </footer>
</main>

<ArtworkDialog {selected} onclose={() => (selected = null)} />

<style>
  .editor-tools,
  .placement,
  .slot-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
  }
  .editor-tools span,
  .placement span {
    font-size: 12px;
  }
  input {
    width: 70px;
    padding: 7px;
    border: 1px solid #a9b8a6;
    border-radius: 6px;
  }
  .placement {
    padding: 14px;
    background: #e2ebdc;
    border-radius: 8px;
    position: fixed;
    width: 320px;
    max-width: calc(100vw - 16px);
    max-height: calc(100dvh - 16px);
    overflow: auto;
    box-shadow: 0 8px 32px #24332240;
    border: 1px solid #9aae91;
    z-index: 100;
  }
  .slot-list button {
    padding: 5px 10px;
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  @media print {
    .editor-tools,
    .placement,
    .slot-list {
      display: none;
    }
  }
</style>
