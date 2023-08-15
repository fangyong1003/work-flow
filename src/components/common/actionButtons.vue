<template>
  <div>
    <template v-for="(btn, index) in unfoldBtn" :key="index">
      <a @click="triggerClick(btn)">{{ btn.text }}</a>
    </template>
    <template v-if="foldBtn.length > 0">
      <a-popover overlayClassName="action-popover-overlay" arrow-point-at-center placement="bottom">
        <a @click.prevent>
          <DownOutlined/>
        </a>
        <template #content>
          <template v-for="(btn, index) in foldBtn" :key="index">
            <a @click="triggerClick(btn)" class="action-dropdown-link">{{ btn.text }}</a>
          </template>
        </template>
      </a-popover>
    </template>
  </div>
</template>

<script>
import {DownOutlined} from '@ant-design/icons-vue';

export default {
  name: 'ActionButtons',
  components: {DownOutlined},
  data() {
    return {
      unfoldBtn: [],
      foldBtn: []
    };
  },
  props: {
    // 按钮个数限制
    limit: {type: Number, default: 3},
    buttons: {type: Array, default: () => []},
    record: {type: Object},
    index: {type: Number}
  },
  watch: {
    record: {
      handler: function () {
        this.getRenders();
      },
      deep: true
    }
  },
  computed: {
    visibleButtons() {
      return this.buttons.filter((button) => {
        return button.visible ? button.visible(this.record, this.index) : true;
      });
    }
  },
  methods: {
    getRenders() {
      this.unfoldBtn = [];
      this.foldBtn = [];
      this.visibleButtons.forEach((button, index) => {
        if (this.limit === 0 || index < this.limit) {
          this.unfoldBtn.push(button);
        } else {
          this.foldBtn.push(button);
        }
      });
    },
    triggerClick(button) {
      if (button.click) {
        button.click(this.record, this.index);
      }
    }
  },
  mounted() {
    this.getRenders();
  }
};
</script>

<style lang="less">
.action-popover-overlay {
  .ant-popover-inner-content {
    padding: 7px 0;
  }
}

.action-dropdown-link {
  display: block;
  padding: 7px 16px;

  &:hover {
    background: #ECF6FF;
  }
}
</style>