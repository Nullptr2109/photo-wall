<script lang="ts">
  import { backgroundUrl, WALL } from '../lib/gallery';
  import { overlaps, outside, type Corner, type Direction } from '../lib/layout';
  import type { PhotoSlot } from '../lib/types';
  interface Props {
    slots: PhotoSlot[];
    outlineMode: boolean;
    showBackground: boolean;
    showDimensions: boolean;
    activeId: string | null;
    draft: PhotoSlot | null;
    onselect: (slot: PhotoSlot) => void;
    onadd: (slot: PhotoSlot, corner: Corner, direction: Direction, event: MouseEvent) => void;
    ondelete: (id: string) => void;
  }
  let {
    slots,
    outlineMode,
    showBackground,
    showDimensions,
    activeId,
    draft,
    onselect,
    onadd,
    ondelete,
  }: Props = $props();
  const corners: Corner[] = ['tl', 'tr', 'bl', 'br'];
  const directions: Direction[] = ['vertical', 'horizontal', 'diagonal'];
  const names = { tl: '左上', tr: '右上', bl: '左下', br: '右下' };
  function arrow(c: Corner, d: Direction) {
    return d === 'vertical'
      ? c.startsWith('t')
        ? '↑'
        : '↓'
      : d === 'horizontal'
        ? c.endsWith('r')
          ? '→'
          : '←'
        : { tl: '↖', tr: '↗', bl: '↙', br: '↘' }[c];
  }
  function style(s: PhotoSlot) {
    return `left:${(s.x / WALL.width) * 100}%;top:${(s.y / WALL.height) * 100}%;width:${(s.width / WALL.width) * 100}%;height:${(s.height / WALL.height) * 100}%`;
  }
</script>

<div class="wall" class:editing={outlineMode}>
  {#if showBackground}<img class="landscape" src={backgroundUrl} alt="风景背景" />{/if}
  {#each slots as slot, i (slot.id)}
    <div
      class="frame"
      class:active={activeId === slot.id && outlineMode}
      class:conflict={outlineMode &&
        (outside(slot) || slots.some((other) => other.id !== slot.id && overlaps(slot, other)))}
      style={style(slot)}
    >
      <button
        class="photo"
        onclick={() => onselect(slot)}
        aria-label={`选择占位框 ${i + 1}，${slot.width} × ${slot.height} cm`}
      >
        {#if !outlineMode}<img src={slot.artwork.imageUrl} alt={slot.artwork.title} />{:else}<span
            class="number">{i + 1}</span
          >{/if}
        {#if showDimensions}<span class="size-label">{slot.width} × {slot.height} cm</span>{/if}
      </button>
      {#if outlineMode && activeId === slot.id}
        <button class="delete" aria-label={`删除占位框 ${i + 1}`} onclick={() => ondelete(slot.id)}
          >删除</button
        >
        <div class="handles">
          {#each corners as corner}
            {#each directions as direction}
              <button
                class="handle"
                style:left={corner.endsWith('r') ? '100%' : '0%'}
                style:top={corner.startsWith('b') ? '100%' : '0%'}
                style:--dx={`${direction === 'vertical' ? 0 : corner.endsWith('r') ? 24 : -24}px`}
                style:--dy={`${direction === 'horizontal' ? 0 : corner.startsWith('b') ? 24 : -24}px`}
                aria-label={`${names[corner]}角向${arrow(corner, direction)}添加`}
                title={`${names[corner]}角 ${arrow(corner, direction)} 添加照片`}
                onclick={(event) => onadd(slot, corner, direction, event)}
                >{arrow(corner, direction)}</button
              >
            {/each}
          {/each}
        </div>
      {/if}
    </div>
  {/each}
  {#if outlineMode && draft}<div class="draft" style={style(draft)}>
      待放置<br />{draft.width} × {draft.height} cm
    </div>{/if}
</div>

<style>
  .wall {
    position: relative;
    width: 100%;
    aspect-ratio: 4/3;
    background: #f0f1e5;
    box-shadow: 0 16px 35px #56664b18;
  }
  .landscape {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .frame {
    position: absolute;
  }
  .photo {
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
  }
  .photo img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .editing .photo {
    border: 1px solid #617a60;
    background: #ffffff25;
  }
  .active {
    z-index: 3;
  }
  .active .photo {
    outline: 2px solid #486b48;
  }
  .conflict .photo {
    border-color: #bb4b42;
  }
  .number {
    color: #405a40;
    background: #ffffffaa;
    padding: 3px 7px;
    border-radius: 20px;
  }
  .size-label {
    position: absolute;
    bottom: 3px;
    left: 0;
    right: 0;
    background: #f9f7efdf;
    font-size: 10px;
  }
  .delete {
    position: absolute;
    top: 5px;
    right: 5px;
    padding: 3px 7px;
    font-size: 11px;
    background: #fff;
    color: #a23b32;
  }
  .handle {
    position: absolute;
    transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy)));
    width: 24px;
    height: 24px;
    padding: 0;
    background: #fff;
    border: 1px solid #6e8668;
    color: #365632;
    font-size: 18px;
    line-height: 20px;
  }
  .draft {
    position: absolute;
    pointer-events: none;
    z-index: 5;
    border: 2px dashed #375f94;
    background: #c8ddf088;
    display: grid;
    place-content: center;
    text-align: center;
    font-size: 12px;
    color: #234b7d;
  }
  @media print {
    .wall {
      width: 80cm;
      height: 60cm;
      overflow: hidden;
    }
    .handles,
    .delete,
    .number,
    .size-label,
    .draft {
      display: none;
    }
    .active .photo {
      outline: none;
    }
    .editing .photo {
      border: 0.3mm solid rgba(247, 247, 236, 0.75);
      background: transparent;
    }
  }
</style>
