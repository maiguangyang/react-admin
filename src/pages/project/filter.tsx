import { Col, Input } from "antd";
import { FC } from "react";
import { FilterLayer } from "~@/components/Filter";

const { Search } = Input;

// FilterWrapper ...
export const FilterWrapper: FC<{ onSearch?: (value: any, key: string) => void }> = ({ onSearch }) => {
  return (
    <FilterLayer onSearchCallback={onSearch}>
      <Col xs={20} sm={16} md={12} lg={8} xl={6} xxl={6}>
        <div className="filter-item flex align-center">
          <span className="title">类别名称：</span>
          <Search
            placeholder="输入类别名称"
            onSearch={(value: string) => onSearch && onSearch(value, "name_like")}
          />
        </div>
      </Col>
    </FilterLayer>
  );
};
