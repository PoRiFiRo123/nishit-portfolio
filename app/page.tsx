import Cluster from '../components/Cluster';
import Rides from '../components/Rides';
import Statement from '../components/Statement';
import Route from '../components/Route';
import Console from '../components/Console';
import Pair from '../components/Pair';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <>
      <Cluster />
      <Statement />
      <Rides />
      <Route />
      <Console />
      <Pair />
      <Footer />
    </>
  );
}
