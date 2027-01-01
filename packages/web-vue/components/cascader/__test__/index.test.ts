import { mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import Cascader from '../cascader.vue';

const sleep = (timeout = 0) =>
  new Promise((resolve) => setTimeout(resolve, timeout));

const options = [
  {
    value: 'beijing',
    label: 'Beijing',
    children: [
      {
        value: 'chaoyang',
        label: 'ChaoYang',
      },
      {
        value: 'haidian',
        label: 'Haidian',
      },
    ],
  },
  {
    value: 'shanghai',
    label: 'Shanghai',
    children: [
      {
        value: 'huangpu',
        label: 'Huangpu',
      },
    ],
  },
];

describe('Cascader', () => {
  test('ignores option clicks after disabling the open cascader', async () => {
    const wrapper = mount(Cascader, {
      attachTo: document.body,
      props: {
        modelValue: 'apple',
        options: [
          { label: 'Apple', value: 'apple' },
          { label: 'Orange', value: 'orange' },
        ],
        popupVisible: true,
      },
    });
    try {
      await sleep();
      const option = Array.from(
        document.querySelectorAll<HTMLElement>('.arco-cascader-option')
      ).find((element) => element.textContent?.trim() === 'Orange');
      expect(option).toBeDefined();
      await wrapper.setProps({ disabled: true });
      option?.click();
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    } finally {
      wrapper.unmount();
    }
  });

  test('should render panel', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
      },
    });
    await wrapper.find('input').trigger('click');
    const panel = wrapper.findComponent({ name: 'BaseCascaderPanel' });
    expect(panel.html()).toMatchSnapshot();
    await panel.find('.arco-cascader-option').trigger('click');
    expect(panel.html()).toMatchSnapshot();
  });

  test('should render panel (multiple)', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
        multiple: true,
      },
    });
    await wrapper.find('input').trigger('click');
    const panel = wrapper.findComponent({ name: 'BaseCascaderPanel' });
    expect(panel.html()).toMatchSnapshot();
    await panel.find('.arco-cascader-option').trigger('click');
    expect(panel.html()).toMatchSnapshot();
  });

  test('should render search panel', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
        allowSearch: true,
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    await input.setValue('a');
    const panel = wrapper.findComponent({ name: 'CascaderSearchPanel' });
    expect(panel.html()).toMatchSnapshot();
  });

  test('should emit change event', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
      },
    });

    await wrapper.find('input').trigger('click');
    const panel = wrapper.findComponent({ name: 'BaseCascaderPanel' });
    await panel.find('.arco-cascader-option').trigger('click');
    await panel.findAll('.arco-cascader-option')[2].trigger('click');
    expect(wrapper.emitted('change')?.[0]).toEqual(['chaoyang']);
  });

  test('should emit change event (pathMode)', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
        pathMode: true,
      },
    });

    await wrapper.find('input').trigger('click');
    const panel = wrapper.findComponent({ name: 'BaseCascaderPanel' });
    await panel.find('.arco-cascader-option').trigger('click');
    await panel.findAll('.arco-cascader-option')[2].trigger('click');
    expect(wrapper.emitted('change')?.[0]).toEqual([['beijing', 'chaoyang']]);
  });

  test('should emit change event (multiple)', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
        multiple: true,
      },
    });

    await wrapper.find('input').trigger('click');
    const panel = wrapper.findComponent({ name: 'BaseCascaderPanel' });
    await panel.find('.arco-cascader-option').trigger('click');
    await panel.findAllComponents({ name: 'Checkbox' })[2].trigger('click');
    expect(wrapper.emitted('change')?.[0]).toEqual([['chaoyang']]);
  });

  test('should support keyboard action', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    const dropdown = wrapper.findComponent({ name: 'BaseCascaderPanel' });

    await input.trigger('keydown', { key: 'ArrowDown' });
    expect(dropdown.find('.arco-cascader-option-active').text()).toBe(
      'Beijing'
    );

    await input.trigger('keydown', { key: 'ArrowRight' });
    expect(dropdown.findAll('.arco-cascader-panel-column')).toHaveLength(2);
    expect(dropdown.findAll('.arco-cascader-option-active')[1].text()).toBe(
      'ChaoYang'
    );

    await input.trigger('keydown', { key: 'ArrowDown' });
    expect(dropdown.findAll('.arco-cascader-option-active')[1].text()).toBe(
      'Haidian'
    );

    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('change')?.[0]).toEqual(['haidian']);
  });

  test('search panel uses virtual list when virtual-list-props is set', async () => {
    const manyOptions = Array.from({ length: 200 }, (_, index) => ({
      value: `v${index}`,
      label: `SameLabel ${index}`,
    }));
    const wrapper = mount(Cascader, {
      props: {
        options: manyOptions,
        allowSearch: true,
        virtualListProps: { height: 200 },
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    await input.setValue('SameLabel');

    const panel = wrapper.findComponent({ name: 'CascaderSearchPanel' });
    expect(panel.find('.arco-virtual-list').exists()).toBe(true);

    const rendered = panel.findAll('.arco-cascader-search-option');
    expect(rendered.length).toBeGreaterThan(0);
    expect(rendered.length).toBeLessThan(200);
  });

  test('search panel renders all matches without virtual-list-props', async () => {
    const manyOptions = Array.from({ length: 200 }, (_, index) => ({
      value: `v${index}`,
      label: `SameLabel ${index}`,
    }));
    const wrapper = mount(Cascader, {
      props: {
        options: manyOptions,
        allowSearch: true,
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    await input.setValue('SameLabel');

    const panel = wrapper.findComponent({ name: 'CascaderSearchPanel' });
    expect(panel.find('.arco-virtual-list').exists()).toBe(false);
    expect(panel.findAll('.arco-cascader-search-option')).toHaveLength(200);
  });

  test('debounces filtering for large option trees', async () => {
    const manyOptions = Array.from({ length: 2001 }, (_, index) => ({
      value: `v${index}`,
      label: `SameLabel ${index}`,
    }));
    const wrapper = mount(Cascader, {
      props: {
        options: manyOptions,
        allowSearch: true,
        searchDelay: 20,
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    await input.setValue('SameLabel');

    const panel = wrapper.findComponent({ name: 'CascaderSearchPanel' });
    // 超过阈值时过滤被防抖，立即查询不会有结果
    expect(panel.findAll('.arco-cascader-search-option')).toHaveLength(0);

    await sleep(60);
    expect(panel.findAll('.arco-cascader-search-option')).toHaveLength(2001);
  });

  test('search panel passes user virtualListProps.itemKey to inner VirtualList', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
        allowSearch: true,
        virtualListProps: { height: 200, itemKey: 'value' },
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    await input.setValue('a');

    const panel = wrapper.findComponent({ name: 'CascaderSearchPanel' });
    const virtualList = panel.findComponent({ name: 'VirtualList' });
    expect(virtualList.exists()).toBe(true);
    // 用户配置的 itemKey 不能被组件内部覆盖
    expect(virtualList.props('itemKey')).toBe('value');

    // 虚拟行身份按 value 渲染（内部 key 是 beijing-chaoyang 这类路径）
    const keys = panel
      .findAllComponents({ name: 'VirtualListItem' })
      .map((item) => (item.vm.$ as any).vnode.key);
    expect(keys).toEqual(['chaoyang', 'haidian', 'huangpu']);
  });

  test('dropdown column passes user virtualListProps.itemKey to inner VirtualList', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
        virtualListProps: { height: 200, itemKey: 'value' },
      },
    });

    await wrapper.find('input').trigger('click');
    const panel = wrapper.findComponent({ name: 'BaseCascaderPanel' });
    // 展开第二列
    await panel.find('.arco-cascader-option').trigger('click');
    const columns = panel.findAllComponents({ name: 'CascaderColumn' });
    expect(columns).toHaveLength(2);

    const secondColumn = columns[1];
    const virtualList = secondColumn.findComponent({ name: 'VirtualList' });
    expect(virtualList.exists()).toBe(true);
    expect(virtualList.props('itemKey')).toBe('value');

    const keys = secondColumn
      .findAllComponents({ name: 'VirtualListItem' })
      .map((item) => (item.vm.$ as any).vnode.key);
    expect(keys).toEqual(['chaoyang', 'haidian']);
  });
});

describe('Cascader keyboard selection', () => {
  const wrappers: VueWrapper[] = [];

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
  });

  const open = async (props: Record<string, unknown> = {}) => {
    const wrapper = mount(Cascader, { props: { options, ...props } });
    wrappers.push(wrapper);
    await wrapper.find('input').trigger('click');
    return wrapper;
  };

  const press = (wrapper: VueWrapper, key: string) =>
    wrapper.find('input').trigger('keydown', { key });

  const expectChange = (wrapper: VueWrapper, value: unknown) => {
    expect(wrapper.emitted('change')?.slice(-1)).toEqual([[value]]);
    expect(wrapper.emitted('update:modelValue')?.slice(-1)).toEqual([[value]]);
  };

  test.each(
    [false, true].flatMap((pathMode) =>
      ['keyboard', 'mouseenter'].map((activation) => ({ pathMode, activation }))
    )
  )(
    'should expand but not select a parent ($activation, pathMode=$pathMode)',
    async ({ pathMode, activation }) => {
      const wrapper = await open({ pathMode });
      const panel = wrapper.findComponent({ name: 'BaseCascaderPanel' });
      if (activation === 'keyboard') {
        await press(wrapper, 'ArrowDown');
      } else {
        await panel.find('.arco-cascader-option').trigger('mouseenter');
      }
      await press(wrapper, 'Enter');
      expect(wrapper.emitted('change')).toBeUndefined();
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
      expect(wrapper.find('.arco-select-view-opened').exists()).toBe(true);
      expect(panel.findAll('.arco-cascader-panel-column')).toHaveLength(2);

      await press(wrapper, 'ArrowRight');
      await press(wrapper, 'Enter');
      expectChange(wrapper, pathMode ? ['beijing', 'chaoyang'] : 'chaoyang');
      expect(wrapper.find('.arco-select-view-opened').exists()).toBe(false);
      expect(wrapper.findComponent({ name: 'SelectView' }).text()).toContain(
        'ChaoYang'
      );
    }
  );

  test.each([false, true])(
    'should keep strict single parents selectable (pathMode=%s)',
    async (pathMode) => {
      const wrapper = await open({ checkStrictly: true, pathMode });
      await press(wrapper, 'ArrowDown');
      await press(wrapper, 'Enter');
      expectChange(wrapper, pathMode ? ['beijing'] : 'beijing');
      expect(wrapper.findComponent({ name: 'SelectView' }).text()).toBe(
        'Beijing'
      );
      expect(wrapper.find('.arco-select-view-opened').exists()).toBe(false);
    }
  );

  test.each(
    [false, true].flatMap((pathMode) =>
      [false, true].map((checkStrictly) => ({ pathMode, checkStrictly }))
    )
  )(
    'should toggle multiple parents (strict=$checkStrictly, pathMode=$pathMode)',
    async ({ pathMode, checkStrictly }) => {
      const wrapper = await open({
        multiple: true,
        checkStrictly,
        pathMode,
        options: [
          {
            ...options[0],
            children: [
              ...options[0].children,
              { value: 'disabled', label: 'Disabled', disabled: true },
            ],
          },
        ],
      });
      await press(wrapper, 'ArrowDown');
      await press(wrapper, 'Enter');
      const expected = checkStrictly
        ? pathMode
          ? [['beijing']]
          : ['beijing']
        : pathMode
        ? [
            ['beijing', 'chaoyang'],
            ['beijing', 'haidian'],
          ]
        : ['chaoyang', 'haidian'];
      expectChange(wrapper, expected);
      expect(wrapper.find('.arco-select-view-opened').exists()).toBe(true);
      await press(wrapper, 'Enter');
      expectChange(wrapper, []);
      expect(wrapper.find('.arco-select-view-opened').exists()).toBe(true);
    }
  );

  test.each([false, true])(
    'should preserve object values while expanding parents (pathMode=%s)',
    async (pathMode) => {
      const parentValue = { id: 'department', name: 'Engineering' };
      const leafValue = { id: 'team', name: 'Frontend' };
      const wrapper = await open({
        valueKey: 'id',
        pathMode,
        options: [
          {
            value: parentValue,
            label: 'Department',
            children: [{ value: leafValue, label: 'Team' }],
          },
        ],
      });
      await press(wrapper, 'ArrowDown');
      await press(wrapper, 'Enter');
      expect(wrapper.emitted('change')).toBeUndefined();
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
      expect(wrapper.find('.arco-select-view-opened').exists()).toBe(true);
      expect(
        wrapper
          .findComponent({ name: 'BaseCascaderPanel' })
          .findAll('.arco-cascader-panel-column')
      ).toHaveLength(2);
      await press(wrapper, 'ArrowRight');
      await press(wrapper, 'Enter');
      expectChange(wrapper, pathMode ? [parentValue, leafValue] : leafValue);
    }
  );

  test('should not select an unloaded lazy parent on Enter', async () => {
    const wrapper = await open({
      options: [{ value: 'lazy', label: 'Lazy', isLeaf: false }],
      loadMore: () => undefined,
    });
    await press(wrapper, 'ArrowDown');
    await press(wrapper, 'Enter');
    expect(wrapper.emitted('change')).toBeUndefined();
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.find('.arco-select-view-opened').exists()).toBe(true);
  });
});
