<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const open = defineModel<boolean>({ required: true })

const props = withDefaults(
  defineProps<{
    name: string
    pending?: boolean
    error?: string
  }>(),
  {
    pending: false,
    error: '',
  },
)

const emit = defineEmits<{
  confirm: []
}>()

const dialogRef = ref<HTMLElement | null>(null)
const cancelRef = ref<HTMLButtonElement | null>(null)

let returnFocus: HTMLElement | null = null

function setPageScrollLocked(locked: boolean): void {
  const overflow = locked ? 'hidden' : ''
  document.documentElement.style.overflow = overflow
  document.body.style.overflow = overflow
}

function close(): void {
  if (props.pending) return
  open.value = false
}

function confirm(): void {
  if (props.pending) return
  emit('confirm')
}

function isFocusable(element: HTMLElement): boolean {
  if (element.hasAttribute('disabled') || element.tabIndex < 0) return false
  return element.getClientRects().length > 0
}

function onDialogKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }

  if (event.key !== 'Tab' || !dialogRef.value) return

  const focusable = [...dialogRef.value.querySelectorAll<HTMLElement>('button')].filter(isFocusable)
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (!first || !last) return

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(open, (isOpen) => {
  setPageScrollLocked(isOpen)

  if (!isOpen) {
    returnFocus?.focus()
    returnFocus = null
    return
  }

  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  void nextTick(() => {
    cancelRef.value?.focus()
  })
})

onBeforeUnmount(() => {
  setPageScrollLocked(false)
})
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="overlay" @mousedown.self="close">
      <div
        ref="dialogRef"
        class="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-storage-location-title"
        @keydown="onDialogKeydown"
      >
        <p id="delete-storage-location-title" class="message">Удалить место хранения {{ name }}</p>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="actions">
          <button ref="cancelRef" type="button" class="cancel" :disabled="pending" @click="close">
            Отмена
          </button>
          <button type="button" class="confirm" :disabled="pending" @click="confirm">
            Подтвердить
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  z-index: 1100;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: rgb(36 74 115 / 45%);
}

.dialog {
  width: min(480px, 100%);
  padding: 32px 36px 28px;
  border: 1px solid #d4e3f0;
  border-radius: 17px;
  background: #f9fcff;
  box-shadow: 0 16px 40px rgb(55 86 117 / 22%);
}

.message {
  font-family: Lora, Georgia, serif;
  font-size: 24px;
  font-weight: 400;
  line-height: 1.35;
  color: #244a73;
}

.error {
  margin-top: 16px;
  font-family: Arimo, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.4;
  color: #8d2e26;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  justify-content: flex-end;
  margin-top: 28px;
}

.cancel,
.confirm {
  width: 161px;
  height: 48px;
  margin: 0;
  padding: 0;
  border-radius: 40px;
  font-family: Arimo, Arial, sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: normal;
  cursor: pointer;
}

.cancel {
  border: 1px solid #c6d9ee;
  background: transparent;
  color: #244a73;
}

.cancel:hover:not(:disabled) {
  background: transparent;
}

.confirm {
  border: 0;
  background: #809fc0;
  color: #fff;
}

.confirm:hover:not(:disabled) {
  background: #809fc0;
}
</style>
