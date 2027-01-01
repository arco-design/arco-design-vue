import { mount } from '@vue/test-utils';
import Select from '../index';

describe('Select', () => {
  test('show dropdown correctly', async () => {
    const wrapper = mount(Select, {
      props: {
        options: ['Beijing', 'Shanghai', 'Guangzhou', 'Chengdu'],
      },
    });

    await wrapper.find('.arco-select-view').trigger('click');

    expect(document.body.outerHTML).toMatchSnapshot();
  });

  test('keyboard correctly', async () => {
    const wrapper = mount(Select, {
      props: {
        options: ['Beijing', 'Shanghai', 'Guangzhou'],
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    const dropdown = wrapper.findComponent({ name: 'SelectDropdown' });
    await input.trigger('keydown', { key: 'ArrowUp' });

    expect(dropdown.find('.arco-select-option-active').text()).toBe(
      'Guangzhou'
    );

    await input.trigger('keydown', { key: 'ArrowDown' });

    expect(dropdown.find('.arco-select-option-active').text()).toBe('Beijing');

    await input.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('change')?.[0]).toEqual(['Beijing']);
  });

  test('should support mouse', async () => {
    const wrapper = mount(Select, {
      props: {
        options: ['Beijing', 'Shanghai', 'Guangzhou'],
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    const dropdown = wrapper.findComponent({ name: 'SelectDropdown' });
    const options = dropdown.findAll('.arco-select-option');
    await options[0].trigger('mouseenter');
    await options[0].trigger('mouseleave');
    await options[1].trigger('mouseenter');
    await options[1].trigger('click');

    expect(wrapper.emitted('change')?.[0]).toEqual(['Shanghai']);
  });

  test('should show search option', async () => {
    const wrapper = mount(Select, {
      props: {
        options: ['Beijing', 'Shanghai', 'Guangzhou'],
        allowSearch: true,
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    await input.setValue('sh');
    const dropdown = wrapper.findComponent({ name: 'SelectDropdown' });
    const option = dropdown.find('.arco-select-option');
    expect(option.text()).toBe('Shanghai');
  });

  test('should enable create option', async () => {
    const wrapper = mount(Select, {
      props: {
        options: ['Beijing', 'Shanghai', 'Guangzhou'],
        allowCreate: true,
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');
    await input.setValue('Xian');
    await input.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('change')?.[0]).toEqual(['Xian']);
  });

  test('should keep searching after a late compositionupdate', async () => {
    const wrapper = mount(Select, {
      props: {
        options: ['Beijing', 'Shanghai', 'Guangzhou'],
        allowSearch: true,
      },
    });

    const input = wrapper.find('input');
    await input.trigger('click');

    // 中文输入法组合输入：start -> update -> end
    await input.trigger('compositionstart');
    (input.element as HTMLInputElement).value = '生活';
    await input.trigger('compositionupdate', { data: '生活' });
    await input.trigger('compositionend', { data: '生活' });

    // 快速中英文切换时，浏览器可能在 compositionend 之后补发一次
    // compositionupdate，此时不能再把内部组合状态锁回 true
    await input.trigger('compositionupdate', { data: 'A' });

    (input.element as HTMLInputElement).value = '生活A';
    await input.trigger('input');

    expect(wrapper.emitted('inputValueChange')?.at(-1)).toEqual(['生活A']);
  });
});
