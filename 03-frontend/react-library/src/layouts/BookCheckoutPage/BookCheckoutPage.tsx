import { useEffect, useState } from "react";
import BookModel from "../../models/BookModel";
import { SpinnerLoading } from "../Utils/SpinnerLoading";
import { StarsReview } from "../Utils/StarsReview";
import { CheckoutAndReviewBox } from "./CheckoutAndReviewBox";
import ReviewModel from "../../models/ReviewModel";
import { error } from "console";
import { LatestReviews } from "./LatestReviews";
import { useAuth0 } from "@auth0/auth0-react";
import ReviewRequestModel from "../../models/ReviewRequestModel";


export const BookCheckoutPage = () => {

  const{isAuthenticated, getAccessTokenSilently} = useAuth0();


  const [book, setBook] = useState<BookModel>();
  const [isLoading, setIsLoading] = useState(true);
  const [httpError, setHttpError] = useState(null);
  
  //Review  state
  const[reviews, setReviews] = useState<ReviewModel[]>([]);
  const[totalStars,setTotalStars] = useState(0);
  const[isLoadingReview, setIsLoadingReview] = useState(true)

  const[isReviewLeft, setIsReviewLeft] = useState(false);
  const[isLoadingUserReview, setIsLoadingUserReview] = useState(true);

  //Loans count state
  const[currentLoansCount, setCurrentLoansCount] = useState(0);
  const[isLoadingCurrentLoansCount, setIsLoadingCurrentLoansCount] = useState(true);

  // is book checked out 
  const[isCheckedOut, setIsCheckedOut] = useState(false);
  const[isLoadingBookCheckedOut, setIsLoadingBookCheckedOut] = useState(true);

  const bookId = window.location.pathname.split("/")[2];

  useEffect(() => {
    const fetchBook = async () => {
      const baseUrl: string = `http://localhost:8081/api/books/${bookId}`;

      const response = await fetch(baseUrl);

      if (!response.ok) {
        throw new Error("Something went wrong!");
      }

      const responseJson = await response.json();

      const loadedBook: BookModel = {
        id: responseJson.id,
        title: responseJson.title,
        author: responseJson.author,
        description: responseJson.description,
        copies: responseJson.copies,
        copiesAvailable: responseJson.copiesAvailable,
        category: responseJson.category,
        img: responseJson.img,
      };

      setBook(loadedBook);
      setIsLoading(false);
    };
    fetchBook().catch((error: any) => {
      setIsLoading(false);
      setHttpError(error.message);
    });
  }, [isCheckedOut]);

  useEffect(() => {
    const fetchBookReviews = async () =>{
        const reviewUrl: string =`http://localhost:8081/api/reviews/search/findByBookId?bookId=${bookId}`;
        
        const responseReviews = await fetch(reviewUrl);

        if(!responseReviews.ok){
          throw new Error('Something went wrong!');
        }

        const responseJsonReviews = await responseReviews.json();

        const responseData = responseJsonReviews._embedded.reviews;
        

        const loadedReviews: ReviewModel[] = [];

        let weightedStarReviews: number = 0;

        for(const key in responseData){
          loadedReviews.push({
            id: responseData[key].id,
            userEmail: responseData[key].userEmail,
            date: responseData[key].date,
            rating: responseData[key].rating,
            book_id: responseData[key].bookId,
            reviewDescription: responseData[key].reviewDescription,
          });
          weightedStarReviews =weightedStarReviews + responseData[key].rating;
        }
        if(loadedReviews){
          const round = (Math.round((weightedStarReviews / loadedReviews.length) *2) /2).toFixed(1);
          setTotalStars(Number(round));
        }
        setReviews(loadedReviews);
        setIsLoadingReview(false);
    };
    fetchBookReviews().catch((error: any) => {
      setIsLoadingReview(false);
      setHttpError(error.message);
    })
  }, [isReviewLeft]);

  useEffect(() => {
    const fetchUserReviewBook = async () => {
      if (isAuthenticated) {
       try{
        const token = await getAccessTokenSilently();
        
        const requestOptions = {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type' : 'application/json'
          }
        };
      const url = `http://localhost:8081/api/reviews/secure/user/book?bookId=${bookId}`;
          
      const userReview = await fetch(url, requestOptions);

      if (!userReview.ok) {
            throw new Error('Something went wrong');
          }
          const userReviewResponseJson = await userReview.json();
          setIsReviewLeft(userReviewResponseJson);
      } catch (error: any) {
          setIsLoadingUserReview(false);
          setHttpError(error.message);
        }
      }
      setIsLoadingUserReview(false);
    }

    fetchUserReviewBook().catch((error: any) => {
      setIsLoadingUserReview(false);
      setHttpError(error.message);
    });
  }, [isAuthenticated, getAccessTokenSilently]);

  useEffect(() =>{
    const fetchUserCurrentLoansCount = async () => {
        if(isAuthenticated){
          try{
            const token = await getAccessTokenSilently();

            const requestOptions = {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`, 
              'Content-Type': 'application/json'
              }
            };
            const url = `http://localhost:8081/api/books/secure/currentloans/count`;
            const response = await fetch(url, requestOptions);

            if(!response.ok){
              throw new Error('Something went wrong!');
            }

            const currentLoansCountResponse = await response.json();
            setCurrentLoansCount(currentLoansCountResponse);
          } catch (error : any){
          setIsLoadingCurrentLoansCount(false);
          setCurrentLoansCount(error.message);
        }
          
        }
        setIsLoadingCurrentLoansCount(false);
    }
    fetchUserCurrentLoansCount().catch((error : any) =>{
      setIsLoadingCurrentLoansCount(false);
      setHttpError(error.message);
    })
  }, [isAuthenticated, getAccessTokenSilently, isCheckedOut]);

  useEffect(() => {
    const fetchUserCheckedOutBook = async () =>{
    if(isAuthenticated){
        try{
          const token =await getAccessTokenSilently();

          const requestOptions = {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          };

          const url = `http://localhost:8081/api/books/secure/ischeckedout/byuser?bookId=${bookId}`;

          const bookCheckedOut = await fetch(url, requestOptions);
          if(!bookCheckedOut.ok){
            throw new Error('Something went wrong!')
          }

          const bookCheckedOutResponseJson = await bookCheckedOut.json();
          setIsCheckedOut(bookCheckedOutResponseJson);
        } catch (error: any){
          setIsLoadingBookCheckedOut(false);
          console.error(error.message);
        }
    }
    setIsLoadingBookCheckedOut(false);
  }
  fetchUserCheckedOutBook().catch((error : any) =>{
    setIsLoadingBookCheckedOut(false);
    setHttpError(error.message);
  });
  },[isAuthenticated, getAccessTokenSilently]);

  if (isLoading || isLoadingReview || isLoadingCurrentLoansCount || isLoadingBookCheckedOut || isLoadingUserReview) {
    return <SpinnerLoading />;
  }
  if (httpError) {
    return (
      <div className="container m-5">
        <p>{httpError}</p>
      </div>
    );
  }
  const checkoutBook = async () =>{
    const url = `http://localhost:8081/api/books/secure/checkout?bookId=${bookId}`;
    try{
      const token = await getAccessTokenSilently();
      const requestOptions = {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        } 
      };
      const returnResponse = await fetch(url, requestOptions);
      if(!returnResponse.ok){
        throw new Error('Something went wrong!');
      }
      setIsCheckedOut(true);
    } catch( error: any) {
      setHttpError(error.response);
    }
  }

  const submitReview = async (starInput: number, reviewDescription: string) => {
    let bookId: number = 0;
    
    const pathBookId = window.location.pathname.split("/")[2];
    if (book?.id) {
        bookId = book.id;
    }
      console.log("📤 Enviando reseña para el Book ID:", bookId);
    const reviewRequestModel = new ReviewRequestModel(starInput, bookId, reviewDescription);
    
    const url = `http://localhost:8081/api/reviews/secure`;

    try {
        const token = await getAccessTokenSilently();
        
        const requestOptions = {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(reviewRequestModel)
        };

        const returnResponse = await fetch(url, requestOptions);
        
        if (!returnResponse.ok) {
            throw new Error('Something went wrong!');
        }

        setIsReviewLeft(true);

    } catch (error: any) {
        setHttpError(error.message);
    }
  }

  return (
    <div>
      <div className="container d-none d-lg-block">
        <div className="row mt-5">
          <div className="col-sm-2 col-md-2">
            {book?.img ?
            <img src={book?.img} width='226' height='349' alt="Book" />
            :
            <img src={require('./../../Images/BooksImages/book-luv2code-1000.png')} width='226' 
            height='349' alt="Book" />
          }
          </div>
          <div className="col-4 col-md-4 container">
            <div className="ml-2">
              <h2>{book?.title}</h2>
              <h5 className="text-primary">{book?.author}</h5>
              <p className="lead">{book?.description}</p>
              <StarsReview rating={totalStars} size={32}/>
            </div>
          </div>
          <CheckoutAndReviewBox 
          book={book} 
          mobile={false} 
          currentLoansCount={currentLoansCount} 
          isAuthenticated={isAuthenticated} 
          isCheckedOut={isCheckedOut}
          checkoutBook={checkoutBook}
          isReviewLeft={isReviewLeft}
          submitReview={submitReview}/> 
        </div>
        <hr/>
        <LatestReviews reviews={reviews} mobile={false} bookId={book?.id}/>
      </div>
      <div className="container d-lg-none mt-5">
        <div className="d-flex justify-content-center align-items-center">
          {book?.img ?
            <img src={book?.img} width='226' height='349' alt="Book" />
            :
            <img src={require('./../../Images/BooksImages/book-luv2code-1000.png')} width='226' 
            height='349' alt="Book" />
          }
        </div>
        <div className="mt-4">
          <div className="ml-2">
            <h2>{book?.title}</h2>
            <h5 className="text-primary">{book?.author}</h5>
            <p className="lead">{book?.description}</p>
            <StarsReview rating={totalStars} size={32}/>
          </div>
        </div>
        <CheckoutAndReviewBox 
        book={book} 
        mobile={true} 
        currentLoansCount={currentLoansCount} 
        isAuthenticated={isAuthenticated} 
        isCheckedOut={isCheckedOut}
        checkoutBook={checkoutBook}
        isReviewLeft={isReviewLeft}
        submitReview={submitReview}/>
        <hr />
        <LatestReviews reviews={reviews} mobile={true} bookId={book?.id}/>
      </div>
    </div>
  );
};
