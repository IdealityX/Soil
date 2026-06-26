export class ThinkStreamParser {
  constructor() {
    this.mode = 'before'
    this.pending = ''
    this.thinking = ''
    this.content = ''
  }

  feed(chunk) {
    this.pending += chunk
    this._process()
    return { thinking: this.thinking, content: this.content }
  }

  _process() {
    while (this.pending.length) {
      if (this.mode === 'before') {
        const i = this.pending.indexOf('')
        if (i === -1) {
          this.content += this.pending
          this.pending = ''
          break
        }
        this.content += this.pending.slice(0, i)
        this.pending = this.pending.slice(i + 7)
        this.mode = 'think'
      } else if (this.mode === 'think') {
        const i = this.pending.indexOf('')
        if (i === -1) {
          this.thinking += this.pending
          this.pending = ''
          break
        }
        this.thinking += this.pending.slice(0, i)
        this.pending = this.pending.slice(i + 8)
        this.mode = 'after'
      } else {
        this.content += this.pending
        this.pending = ''
        break
      }
    }
  }
}
