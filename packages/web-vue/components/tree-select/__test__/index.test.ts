import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import TreeSelect from '../index';
import Tree from '../../tree';

const treeData = [
  {
    key: 'node1',
    title: 'Node1',
    children: [{ key: 'node1-1', title: 'Node1-1' }],
  },
  { key: 'node2', title: 'Node2' },
];

describe('TreeSelect', () => {
  it('passes searchValue to the inner Tree when searching with virtual list', async () => {
    const wrapper = mount(TreeSelect, {
      props: {
        data: treeData,
        allowSearch: true,
        defaultPopupVisible: true,
        virtualListProps: { height: 200 },
      },
    });
    await nextTick();

    const tree = wrapper.findComponent(Tree);
    expect(tree.exists()).toBe(true);
    expect(tree.props('searchValue')).toBe('');

    const input = wrapper.find('input.arco-select-view-input');
    expect(input.exists()).toBe(true);
    await input.setValue('Node2');
    await nextTick();

    expect(tree.props('searchValue')).toBe('Node2');
  });
});
