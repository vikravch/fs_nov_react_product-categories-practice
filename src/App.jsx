/* eslint-disable jsx-a11y/accessible-emoji */
/* eslint-disable prettier/prettier */
/* eslint-disable function-paren-newline */
/* eslint-disable max-len */
/* eslint-disable jsx-a11y/accessible-emoji */

import React, { useMemo, useState } from 'react';
import './App.scss';

import usersFromServer from './api/users';
import categoriesFromServer from './api/categories';
import productsFromServer from './api/products';

export const App = () => {
  const [selectedUserId, setSelectedUserId] = useState(0);
  const [query, setQuery] = useState('');
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [sort, setSort] = useState({ field: null, direction: null });

  const mapProduct = product => {
    const category = categoriesFromServer.find(
      c => c.id === product.categoryId,
    );
    const user = usersFromServer.find(u => u.id === category.ownerId);

    return { ...product, category, user };
  };

  const products = useMemo(() => productsFromServer.map(mapProduct), []);

  let visibleProducts = [...products];

  if (selectedUserId !== 0) {
    const hasSelectedUser = p => p.user.id === selectedUserId;

    visibleProducts = visibleProducts.filter(hasSelectedUser);
  }

  if (query.trim()) {
    const q = query.toLowerCase();
    const includesQuery = p => p.name.toLowerCase().includes(q);

    visibleProducts = visibleProducts.filter(includesQuery);
  }

  if (selectedCategoryIds.length > 0) {
    const isInSelectedCategories = p =>
      selectedCategoryIds.includes(p.category.id);

    visibleProducts = visibleProducts.filter(isInSelectedCategories);
  }

  if (sort.field && sort.direction) {
    visibleProducts.sort((a, b) => {
      let aValue = a[sort.field];
      let bValue = b[sort.field];

      if (sort.field === 'category') {
        aValue = a.category.title;
        bValue = b.category.title;
      }

      if (sort.field === 'user') {
        aValue = a.user.name;
        bValue = b.user.name;
      }

      if (aValue < bValue) {
        return sort.direction === 'asc' ? -1 : 1;
      }

      if (aValue > bValue) {
        return sort.direction === 'asc' ? 1 : -1;
      }

      return 0;
    });
  }

  const handleSort = field => {
    setSort(prev => {
      if (prev.field !== field) {
        return { field, direction: 'asc' };
      }

      if (prev.direction === 'asc') {
        return { field, direction: 'desc' };
      }

      if (prev.direction === 'desc') {
        return { field: null, direction: null };
      }

      return { field, direction: 'asc' };
    });
  };

  const toggleCategory = id => {
    setSelectedCategoryIds(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id],
    );
  };

  const resetAll = () => {
    setSelectedUserId(0);
    setQuery('');
    setSelectedCategoryIds([]);
    setSort({ field: null, direction: null });
  };

  const getSortIcon = field => {
    if (sort.field !== field) {
      return 'fas fa-sort';
    }

    if (sort.direction === 'asc') {
      return 'fas fa-sort-up';
    }

    if (sort.direction === 'desc') {
      return 'fas fa-sort-down';
    }

    return 'fas fa-sort';
  };

  return (
    <div className="section">
      <div className="container">
        <h1 className="title">Product Categories</h1>

        <div className="block">
          <nav className="panel">
            <p className="panel-heading">Filters</p>

            <p className="panel-tabs has-text-weight-bold">
              <a
                data-cy="FilterAllUsers"
                href="#/"
                className={selectedUserId === 0 ? 'is-active' : ''}
                onClick={() => setSelectedUserId(0)}
              >
                All
              </a>

              {usersFromServer.map(user => (
                <a
                  key={user.id}
                  data-cy="FilterUser"
                  href="#/"
                  className={selectedUserId === user.id ? 'is-active' : ''}
                  onClick={() => setSelectedUserId(user.id)}
                >
                  {user.name}
                </a>
              ))}
            </p>

            <div className="panel-block">
              <p className="control has-icons-left has-icons-right">
                <input
                  data-cy="SearchField"
                  type="text"
                  className="input"
                  placeholder="Search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />

                <span className="icon is-left">
                  <i className="fas fa-search" aria-hidden="true" />
                </span>

                {query && (
                  <span className="icon is-right">
                    <button
                      data-cy="ClearButton"
                      type="button"
                      className="delete"
                      onClick={() => setQuery('')}
                    />
                  </span>
                )}
              </p>
            </div>

            <div className="panel-block is-flex-wrap-wrap">
              <a
                href="#/"
                data-cy="AllCategories"
                className={`button is-success mr-6 ${
                  selectedCategoryIds.length === 0 ? '' : 'is-outlined'
                }`}
                onClick={() => setSelectedCategoryIds([])}
              >
                All
              </a>

              {categoriesFromServer.map(cat => (
                <a
                  key={cat.id}
                  data-cy="Category"
                  className={`button mr-2 my-1 ${
                    selectedCategoryIds.includes(cat.id) ? 'is-info' : ''
                  }`}
                  href="#/"
                  onClick={() => toggleCategory(cat.id)}
                >
                  {cat.icon} {cat.title}
                </a>
              ))}
            </div>

            <div className="panel-block">
              <a
                data-cy="ResetAllButton"
                href="#/"
                className="button is-link is-outlined is-fullwidth"
                onClick={resetAll}
              >
                Reset all filters
              </a>
            </div>
          </nav>
        </div>

        <div className="box table-container">
          {visibleProducts.length === 0 && (
            <p data-cy="NoMatchingMessage">
              No products matching selected criteria
            </p>
          )}

          {visibleProducts.length > 0 && (
            <table
              data-cy="ProductTable"
              className="table is-striped is-narrow is-fullwidth"
            >
              <thead>
                <tr>
                  {[
                    { key: 'id', label: 'ID' },
                    { key: 'name', label: 'Product' },
                    { key: 'category', label: 'Category' },
                    { key: 'user', label: 'User' },
                  ].map(col => (
                    <th key={col.key}>
                      <span className="is-flex is-flex-wrap-nowrap">
                        {col.label}
                        <a href="#/" onClick={() => handleSort(col.key)}>
                          <span className="icon">
                            <i
                              data-cy="SortIcon"
                              className={getSortIcon(col.key)}
                            />
                          </span>
                        </a>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visibleProducts.map(product => (
                  <tr data-cy="Product" key={product.id}>
                    <td className="has-text-weight-bold" data-cy="ProductId">
                      {product.id}
                    </td>
                    <td data-cy="ProductName">{product.name}</td>
                    <td data-cy="ProductCategory">
                      {product.category.icon} - {product.category.title}
                    </td>
                    <td
                      data-cy="ProductUser"
                      className={
                        product.user.sex === 'm'
                          ? 'has-text-link'
                          : 'has-text-danger'
                      }
                    >
                      {product.user.name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
