import "../styles/Search.css";
import searchIcon from "../images/search.png";

const Searchbar = (props) => {
  return (
    <div className="search-container">
      <input
        type="text"
        value={props.search}
        onChange={(e) => props.setSearch(e.target.value)}
        placeholder="Search a movie "
      />
      <img src={searchIcon} className="search-img" />
    </div>
  );
};

export default Searchbar;
